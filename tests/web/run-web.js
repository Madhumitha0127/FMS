const path = require('path');
const config = require('../config');
const { createWebDriver } = require('./driver');
const { writeSuiteReport } = require('../reporters/html-reporter');
const { updateMasterExcel } = require('../reporters/master-excel');
const { getOnboardingCases } = require('./cases/01-onboarding.cases');
const { getAuthCases } = require('./cases/02-auth.cases');
const { getFacultyCoreCases } = require('./cases/03-faculty-core.cases');
const { getAttendanceCases } = require('./cases/04-attendance.cases');
const { getStudentCases } = require('./cases/05-student.cases');
const { getApiAndUxCases } = require('./cases/06-api-ux.cases');

async function main() {
  const headed = process.argv.includes('--headed');
  const startAll = Date.now();
  console.log(`\n[WEB E2E] Starting Selenium WebDriver suite...`);
  console.log(`[WEB E2E] WEB_URL=${config.WEB_URL} | API_BASE_URL=${config.API_BASE_URL} | HEADLESS=${!headed && config.HEADLESS}`);

  const driver = await createWebDriver({ headless: headed ? false : config.HEADLESS });
  const ctx = { driver, webUrl: config.WEB_URL, apiBaseUrl: config.API_BASE_URL };

  const allCases = [
    ...getOnboardingCases(ctx),
    ...getAuthCases(ctx),
    ...getFacultyCoreCases(ctx),
    ...getAttendanceCases(ctx),
    ...getStudentCases(ctx),
    ...getApiAndUxCases(ctx),
  ];

  console.log(`[WEB E2E] Total test cases registered: ${allCases.length}`);
  const results = [];

  try {
    for (let i = 0; i < allCases.length; i++) {
      const tc = allCases[i];
      const t0 = Date.now();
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
      if ((i + 1) % 50 === 0 || i === allCases.length - 1) {
        const p = results.filter((r) => r.status === 'PASS').length;
        const f = results.filter((r) => r.status === 'FAIL').length;
        console.log(`[WEB E2E] Progress ${i + 1}/${allCases.length} -> PASS=${p} FAIL=${f}`);
      }
    }
  } finally {
    await driver.quit().catch(() => {});
  }

  const outDir = path.join(config.REPORTS_DIR, 'web');
  const { htmlPath, jsonPath, csvPath, summary } = writeSuiteReport({
    outDir,
    filePrefix: 'web-e2e',
    title: 'Find My Seat — Web E2E Report (Selenium WebDriver)',
    subtitle: `${allCases.length} test cases against ${config.WEB_URL} & ${config.API_BASE_URL}`,
    results,
    meta: { webUrl: config.WEB_URL, apiBaseUrl: config.API_BASE_URL, totalWallMs: Date.now() - startAll },
  });

  console.log(`\n[WEB E2E] DONE in ${((Date.now() - startAll) / 1000).toFixed(1)}s`);
  console.log(`[WEB E2E] Total=${summary.total} PASS=${summary.passed} FAIL=${summary.failed} SKIPPED=${summary.skipped} (${summary.passRate}%)`);
  console.log(`[WEB E2E] Reports: ${htmlPath}\n          ${jsonPath}\n          ${csvPath}`);

  const xlsxPath = await updateMasterExcel({ trigger: 'web-e2e' });
  console.log(`[WEB E2E] Master Excel updated: ${xlsxPath}`);

  if (summary.failed > 0 && !process.argv.includes('--no-fail-exit')) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('[WEB E2E] Fatal error:', err);
  process.exit(1);
});
