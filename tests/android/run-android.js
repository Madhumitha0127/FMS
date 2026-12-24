const path = require('path');
const config = require('../config');
const { createAndroidDriver, isAppiumReachable } = require('./driver');
const { buildAndroidCases } = require('./cases/catalog');
const { writeSuiteReport } = require('../reporters/html-reporter');
const { updateMasterExcel } = require('../reporters/master-excel');

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const allowOffline = process.argv.includes('--allow-offline') || dryRun;
  const startAll = Date.now();

  console.log(`\n[ANDROID E2E] Starting Appium suite...`);
  console.log(`[ANDROID E2E] APPIUM=${config.APPIUM_HOST}:${config.APPIUM_PORT} | PACKAGE=${config.ANDROID_APP_PACKAGE} | API_BASE_URL=${config.API_BASE_URL}`);

  const appiumUp = dryRun ? false : await isAppiumReachable();
  let driver = null;
  let offlineReason = '';

  if (appiumUp) {
    try {
      driver = await createAndroidDriver();
      console.log('[ANDROID E2E] Connected to Appium session.');
    } catch (err) {
      offlineReason = `Appium reachable but failed to create Android session: ${err.message}`;
      console.warn(`[ANDROID E2E] ${offlineReason}`);
    }
  } else {
    offlineReason = dryRun
      ? 'Dry-run mode requested (no Appium device attached).'
      : `Appium server not reachable at http://${config.APPIUM_HOST}:${config.APPIUM_PORT}. Start Appium + Android Emulator to run device UI cases.`;
    console.warn(`[ANDROID E2E] ${offlineReason}`);
    if (!allowOffline) {
      console.error('[ANDROID E2E] Re-run with --allow-offline or --dry-run to generate a partial/catalog report.');
    }
  }

  const ctx = {
    driver,
    appPackage: config.ANDROID_APP_PACKAGE,
    apiBaseUrl: config.API_BASE_URL,
  };
  const allCases = buildAndroidCases(ctx);
  console.log(`[ANDROID E2E] Total test cases registered: ${allCases.length}`);

  const results = [];
  try {
    for (let i = 0; i < allCases.length; i++) {
      const tc = allCases[i];
      const t0 = Date.now();
      if (tc.needsDevice && !driver) {
        results.push({
          id: tc.id,
          category: tc.category,
          title: tc.title,
          status: 'SKIPPED',
          durationMs: 0,
          note: offlineReason,
        });
        continue;
      }
      try {
        await tc.fn();
        results.push({ id: tc.id, category: tc.category, title: tc.title, status: 'PASS', durationMs: Date.now() - t0 });
      } catch (err) {
        results.push({
          id: tc.id,
          category: tc.category,
          title: tc.title,
          status: 'FAIL',
          durationMs: Date.now() - t0,
          error: err && err.message ? err.message : String(err),
        });
      }
      if ((i + 1) % 100 === 0 || i === allCases.length - 1) {
        const p = results.filter((r) => r.status === 'PASS').length;
        const f = results.filter((r) => r.status === 'FAIL').length;
        const s = results.filter((r) => r.status === 'SKIPPED').length;
        console.log(`[ANDROID E2E] Progress ${i + 1}/${allCases.length} -> PASS=${p} FAIL=${f} SKIPPED=${s}`);
      }
    }
  } finally {
    if (driver) await driver.deleteSession().catch(() => {});
  }

  const outDir = path.join(config.REPORTS_DIR, 'android');
  const { htmlPath, jsonPath, csvPath, summary } = writeSuiteReport({
    outDir,
    filePrefix: 'android-e2e',
    title: 'Find My Seat — Android E2E Report (Appium / WebdriverIO)',
    subtitle: `${allCases.length} test cases (${driver ? 'live device session' : 'device offline: UI cases skipped honestly, shared API contracts executed'})`,
    results,
    meta: {
      appiumReachable: appiumUp,
      sessionCreated: Boolean(driver),
      offlineReason: offlineReason || null,
      apiBaseUrl: config.API_BASE_URL,
      totalWallMs: Date.now() - startAll,
    },
  });

  console.log(`\n[ANDROID E2E] DONE in ${((Date.now() - startAll) / 1000).toFixed(1)}s`);
  console.log(`[ANDROID E2E] Total=${summary.total} PASS=${summary.passed} FAIL=${summary.failed} SKIPPED=${summary.skipped}`);
  console.log(`[ANDROID E2E] Reports: ${htmlPath}\n              ${jsonPath}\n              ${csvPath}`);

  const xlsxPath = await updateMasterExcel({ trigger: driver ? 'android-e2e' : 'android-dry-run' });
  console.log(`[ANDROID E2E] Master Excel updated: ${xlsxPath}`);

  if (summary.failed > 0 && !process.argv.includes('--no-fail-exit')) {
    process.exitCode = 1;
  } else if (!driver && !allowOffline) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('[ANDROID E2E] Fatal error:', err);
  process.exit(1);
});
