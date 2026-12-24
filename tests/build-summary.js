const fs = require('fs');
const path = require('path');
const { REPORTS_DIR } = require('./config');
const { escapeHtml } = require('./reporters/html-reporter');
const { updateMasterExcel } = require('./reporters/master-excel');

function readJson(relPath) {
  const full = path.join(REPORTS_DIR, relPath);
  if (!fs.existsSync(full)) return null;
  try {
    return JSON.parse(fs.readFileSync(full, 'utf8'));
  } catch {
    return null;
  }
}

const web = readJson('web/web-e2e-results.json');
const android = readJson('android/android-e2e-results.json');
const security = readJson('security/security-results.json');
const load = readJson('load/load-results.json');

const cardHtml = (title, href, body) => `
  <div class="card">
    <h2>${escapeHtml(title)}</h2>
    ${body}
    <p style="margin-top:14px;"><a href="${escapeHtml(href)}">Open detailed report &rarr;</a></p>
  </div>`;

const webBody = web
  ? `<p class="stat"><span class="pass">${web.passed}</span> / ${web.total} passed &bull; <span class="fail">${web.failed} failed</span> &bull; ${web.skipped} skipped</p><p class="meta">Pass rate (executed): ${web.passRate}% &bull; ${(web.durationMs / 1000).toFixed(1)}s</p>`
  : '<p class="meta">No report generated yet.</p>';

const androidBody = android
  ? `<p class="stat"><span class="pass">${android.passed}</span> / ${android.total} passed &bull; <span class="fail">${android.failed} failed</span> &bull; <span class="skip">${android.skipped} skipped</span></p><p class="meta">Pass rate (executed): ${android.passRate}% &bull; ${(android.durationMs / 1000).toFixed(1)}s</p>`
  : '<p class="meta">No report generated yet.</p>';

const secBody = security
  ? `<p class="stat">${security.findings.length} findings (<span class="fail">${security.counts.CRITICAL || 0} Critical</span>, <span class="fail">${security.counts.HIGH || 0} High</span>, <span class="skip">${security.counts.MEDIUM || 0} Medium</span>, ${security.counts.LOW || 0} Low)</p><p class="meta">Checks run: ${security.checksRun}</p>`
  : '<p class="meta">No report generated yet.</p>';

const loadBody = load
  ? `<p class="stat">${load.overall.totalRequests} requests &bull; ${load.overall.avgRps.toFixed(1)} RPS avg &bull; ${load.overall.errorRate.toFixed(2)}% errors</p><p class="meta">${load.scenarios.length} endpoints tested</p>`
  : '<p class="meta">No report generated yet.</p>';

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>FMS Full Test Suite Summary</title>
<style>
  body { margin:0; font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif; background:#f0f8ff; color:#0a2540; padding:28px; }
  .wrap { max-width:1100px; margin:0 auto; }
  .hero { background:linear-gradient(135deg,#0a2540,#1f87ba); color:#fff; padding:26px 30px; border-radius:16px; margin-bottom:22px; }
  .hero h1 { margin:0 0 6px; font-size:26px; }
  .hero p { margin:0; opacity:.88; }
  .grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(260px,1fr)); gap:16px; }
  .card { background:#fff; border-radius:14px; padding:20px; box-shadow:0 2px 10px rgba(10,37,64,.08); }
  .card h2 { margin:0 0 10px; font-size:17px; }
  .stat { font-size:16px; font-weight:600; margin:0 0 6px; }
  .meta { font-size:13px; color:#5f6a7a; margin:0; }
  .pass { color:#0d9488; } .fail { color:#dc2626; } .skip { color:#d97706; }
  a { color:#1f87ba; font-weight:600; text-decoration:none; }
  a:hover { text-decoration:underline; }
</style>
</head>
<body>
<div class="wrap">
  <div class="hero">
    <h1>Find My Seat — Full QA Summary</h1>
    <p>Selenium Web E2E (400) &bull; Appium Android E2E (400) &bull; Security Audit &bull; Load Test &bull; Generated ${escapeHtml(new Date().toISOString())}</p>
  </div>
  <div class="grid">
    ${cardHtml('Web E2E (Selenium)', 'web/web-e2e-report.html', webBody)}
    ${cardHtml('Android E2E (Appium)', 'android/android-e2e-report.html', androidBody)}
    ${cardHtml('Vulnerability & Security', 'security/security-report.html', secBody)}
    ${cardHtml('Load & Performance', 'load/load-report.html', loadBody)}
  </div>
</div>
</body>
</html>`;

fs.mkdirSync(REPORTS_DIR, { recursive: true });
const outPath = path.join(REPORTS_DIR, 'summary.html');
fs.writeFileSync(outPath, html, 'utf8');
console.log(`Combined summary written to: ${outPath}`);

updateMasterExcel({ trigger: 'summary-build' })
  .then((xlsxPath) => console.log(`Master Excel report updated: ${xlsxPath}`))
  .catch((err) => console.error('Failed to update Master Excel report:', err));
