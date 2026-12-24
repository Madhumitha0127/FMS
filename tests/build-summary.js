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

const suites = [
  { name: 'Appium', data: android, href: 'android/android-e2e-report.html' },
  { name: 'Selenium', data: web, href: 'web/web-e2e-report.html' },
  { name: 'Load', data: load, href: 'load/load-report.html' },
  { name: 'Security', data: security, href: 'security/security-report.html' },
];

const totalDesigned = suites.reduce((s, x) => s + (x.data?.total ?? 0), 0);
const totalPassed = suites.reduce((s, x) => s + (x.data?.passed ?? 0), 0);
const totalFailed = suites.reduce((s, x) => s + (x.data?.failed ?? 0), 0);
const totalSkipped = suites.reduce((s, x) => s + (x.data?.skipped ?? 0), 0);
const totalBlocked = 0;
const totalExecuted = totalPassed + totalFailed;
const passRate = totalExecuted > 0 ? ((totalPassed / totalExecuted) * 100).toFixed(2) : '0.00';

// Exact Markdown table format for GitHub Actions Summary ($GITHUB_STEP_SUMMARY)
const markdown = [
  '## Find My Seat — Master Test Report',
  '',
  '| Metric | Value |',
  '|---|---|',
  `| Total Unique Designed | ${totalDesigned} |`,
  `| Executed | ${totalExecuted} |`,
  `| Passed | ${totalPassed} |`,
  `| Failed | ${totalFailed} |`,
  `| Blocked | ${totalBlocked} |`,
  `| Skipped | ${totalSkipped} |`,
  `| Pass Rate | ${passRate}% |`,
  '',
  '### Suite Breakdown',
  '',
  '| Suite | Total | Passed | Failed | Blocked | Skipped |',
  '|---|---|---|---|---|---|',
  ...suites.map(
    (s) =>
      `| ${s.name} | ${s.data?.total ?? 0} | ${s.data?.passed ?? 0} | ${s.data?.failed ?? 0} | 0 | ${s.data?.skipped ?? 0} |`
  ),
  '',
  '> Downloadable Excel Master Report: **FMS-Master-Test-Report.xlsx** (artifact: `fms-master-excel-report`)',
].join('\n');

console.log('\n' + markdown + '\n');

// Write directly to GitHub Actions Job Summary tab if running in CI
if (process.env.GITHUB_STEP_SUMMARY) {
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown + '\n', 'utf8');
}

// Styled HTML summary matching exact same table format
const suiteRowsHtml = suites
  .map(
    (s) => `
    <tr>
      <td><a href="${escapeHtml(s.href)}">${escapeHtml(s.name)}</a></td>
      <td class="num">${s.data?.total ?? 0}</td>
      <td class="num pass">${s.data?.passed ?? 0}</td>
      <td class="num fail">${s.data?.failed ?? 0}</td>
      <td class="num">0</td>
      <td class="num skip">${s.data?.skipped ?? 0}</td>
    </tr>`
  )
  .join('');

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Find My Seat — Master Test Report</title>
<style>
  body { margin:0; font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif; background:#0d1117; color:#e6edf3; padding:28px; }
  .wrap { max-width:960px; margin:0 auto; }
  h1 { margin:0 0 18px; font-size:26px; }
  h2 { margin:28px 0 12px; font-size:20px; }
  table { width:100%; border-collapse:collapse; margin-bottom:14px; font-size:14px; }
  th, td { border:1px solid #30363d; padding:10px 14px; text-align:left; }
  th { background:#161b22; font-weight:600; }
  tr:nth-child(even) td { background:#11161d; }
  .num { text-align:right; font-variant-numeric:tabular-nums; }
  .pass { color:#3fb950; font-weight:600; }
  .fail { color:#f85149; font-weight:600; }
  .skip { color:#d29922; font-weight:600; }
  a { color:#58a6ff; text-decoration:none; font-weight:600; }
  a:hover { text-decoration:underline; }
  .meta { color:#8b949e; font-size:13px; margin-top:14px; }
</style>
</head>
<body>
<div class="wrap">
  <h1>Find My Seat — Master Test Report</h1>
  <table>
    <thead><tr><th>Metric</th><th class="num">Value</th></tr></thead>
    <tbody>
      <tr><td>Total Unique Designed</td><td class="num">${totalDesigned}</td></tr>
      <tr><td>Executed</td><td class="num">${totalExecuted}</td></tr>
      <tr><td>Passed</td><td class="num pass">${totalPassed}</td></tr>
      <tr><td>Failed</td><td class="num fail">${totalFailed}</td></tr>
      <tr><td>Blocked</td><td class="num">0</td></tr>
      <tr><td>Skipped</td><td class="num skip">${totalSkipped}</td></tr>
      <tr><td>Pass Rate</td><td class="num">${passRate}%</td></tr>
    </tbody>
  </table>

  <h2>Suite Breakdown</h2>
  <table>
    <thead><tr><th>Suite</th><th class="num">Total</th><th class="num">Passed</th><th class="num">Failed</th><th class="num">Blocked</th><th class="num">Skipped</th></tr></thead>
    <tbody>${suiteRowsHtml}</tbody>
  </table>

  <p class="meta">Excel Master Report: <a href="FMS-Master-Test-Report.xlsx">FMS-Master-Test-Report.xlsx</a> &bull; Generated ${escapeHtml(new Date().toISOString())}</p>
</div>
</body>
</html>`;

fs.mkdirSync(REPORTS_DIR, { recursive: true });
const outPath = path.join(REPORTS_DIR, 'summary.html');
fs.writeFileSync(outPath, html, 'utf8');
console.log(`Combined summary written to: ${outPath}`);

updateMasterExcel({ trigger: 'consolidate' })
  .then((xlsxPath) => console.log(`Master Excel report updated: ${xlsxPath}`))
  .catch((err) => console.error('Failed to update Master Excel report:', err));
