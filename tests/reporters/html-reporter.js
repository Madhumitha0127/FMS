const fs = require('fs');
const path = require('path');

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeCsv(val) {
  const s = String(val ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function writeSuiteReport({ outDir, filePrefix, title, subtitle, results, meta = {} }) {
  fs.mkdirSync(outDir, { recursive: true });

  const total = results.length;
  const passed = results.filter((r) => r.status === 'PASS').length;
  const failed = results.filter((r) => r.status === 'FAIL').length;
  const skipped = results.filter((r) => r.status === 'SKIPPED').length;
  const totalMs = results.reduce((sum, r) => sum + (r.durationMs || 0), 0);
  const executed = passed + failed;
  const passRate = executed > 0 ? ((passed / executed) * 100).toFixed(1) : '0.0';

  const summary = {
    title,
    subtitle,
    generatedAt: new Date().toISOString(),
    total,
    passed,
    failed,
    skipped,
    passRate: Number(passRate),
    durationMs: totalMs,
    meta,
    results,
  };

  // JSON
  const jsonPath = path.join(outDir, `${filePrefix}-results.json`);
  fs.writeFileSync(jsonPath, JSON.stringify(summary, null, 2), 'utf8');

  // CSV
  const csvHeaders = ['ID', 'Category', 'Title', 'Status', 'DurationMs', 'Error', 'Note'];
  const csvRows = results.map((r) =>
    [r.id, r.category, r.title, r.status, r.durationMs ?? 0, r.error ?? '', r.note ?? '']
      .map(escapeCsv)
      .join(',')
  );
  const csvPath = path.join(outDir, `${filePrefix}-results.csv`);
  fs.writeFileSync(csvPath, [csvHeaders.join(','), ...csvRows].join('\n'), 'utf8');

  // Group counts by category
  const byCategory = {};
  for (const r of results) {
    if (!byCategory[r.category]) byCategory[r.category] = { total: 0, passed: 0, failed: 0, skipped: 0 };
    byCategory[r.category].total++;
    if (r.status === 'PASS') byCategory[r.category].passed++;
    else if (r.status === 'FAIL') byCategory[r.category].failed++;
    else byCategory[r.category].skipped++;
  }

  const catRows = Object.entries(byCategory)
    .map(
      ([cat, c]) => `
      <tr>
        <td>${escapeHtml(cat)}</td>
        <td>${c.total}</td>
        <td class="pass">${c.passed}</td>
        <td class="fail">${c.failed}</td>
        <td class="skip">${c.skipped}</td>
      </tr>`
    )
    .join('');

  const rowsHtml = results
    .map((r) => {
      const cls = r.status === 'PASS' ? 'pass' : r.status === 'FAIL' ? 'fail' : 'skip';
      return `
      <tr data-status="${r.status}" data-cat="${escapeHtml(r.category)}">
        <td class="mono">${escapeHtml(r.id)}</td>
        <td>${escapeHtml(r.category)}</td>
        <td>${escapeHtml(r.title)}</td>
        <td><span class="badge ${cls}">${r.status}</span></td>
        <td class="mono">${r.durationMs ?? 0}ms</td>
        <td class="detail">${escapeHtml(r.error || r.note || '')}</td>
      </tr>`;
    })
    .join('');

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${escapeHtml(title)}</title>
<style>
  :root { --bg:#f0f8ff; --card:#fff; --navy:#0a2540; --brand:#4bb4e6; --muted:#5f6a7a; --pass:#0d9488; --fail:#dc2626; --skip:#d97706; }
  * { box-sizing:border-box; }
  body { margin:0; font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif; background:var(--bg); color:var(--navy); padding:24px; }
  .wrap { max-width:1280px; margin:0 auto; }
  .hero { background:linear-gradient(135deg,#0a2540,#1f87ba); color:#fff; padding:24px 28px; border-radius:16px; margin-bottom:20px; }
  .hero h1 { margin:0 0 6px; font-size:24px; }
  .hero p { margin:0; opacity:.88; font-size:14px; }
  .grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(160px,1fr)); gap:12px; margin-bottom:20px; }
  .kpi { background:var(--card); border-radius:12px; padding:16px; box-shadow:0 2px 10px rgba(10,37,64,.07); }
  .kpi .lbl { font-size:12px; color:var(--muted); text-transform:uppercase; letter-spacing:.04em; }
  .kpi .val { font-size:28px; font-weight:700; margin-top:4px; }
  .pass { color:var(--pass); } .fail { color:var(--fail); } .skip { color:var(--skip); }
  .card { background:var(--card); border-radius:14px; padding:18px; box-shadow:0 2px 10px rgba(10,37,64,.07); margin-bottom:18px; overflow-x:auto; }
  table { width:100%; border-collapse:collapse; font-size:13px; }
  th, td { text-align:left; padding:9px 10px; border-bottom:1px solid #e5eef5; vertical-align:top; }
  th { font-size:11px; text-transform:uppercase; color:var(--muted); letter-spacing:.04em; background:#f8fbfe; position:sticky; top:0; }
  .badge { display:inline-block; padding:2px 8px; border-radius:999px; font-size:11px; font-weight:700; }
  .badge.pass { background:#ccfbf1; color:#0f766e; }
  .badge.fail { background:#fee2e2; color:#b91c1c; }
  .badge.skip { background:#fef3c7; color:#b45309; }
  .mono { font-family:ui-monospace,Consolas,monospace; white-space:nowrap; }
  .detail { color:#475569; max-width:380px; word-break:break-word; }
  .controls { display:flex; gap:10px; flex-wrap:wrap; margin-bottom:12px; }
  input, select { padding:8px 10px; border:1px solid #cbd5e1; border-radius:8px; font-size:13px; }
</style>
</head>
<body>
<div class="wrap">
  <div class="hero">
    <h1>${escapeHtml(title)}</h1>
    <p>${escapeHtml(subtitle)} &bull; Generated ${escapeHtml(summary.generatedAt)}</p>
  </div>
  <div class="grid">
    <div class="kpi"><div class="lbl">Total Cases</div><div class="val">${total}</div></div>
    <div class="kpi"><div class="lbl">Passed</div><div class="val pass">${passed}</div></div>
    <div class="kpi"><div class="lbl">Failed</div><div class="val fail">${failed}</div></div>
    <div class="kpi"><div class="lbl">Skipped</div><div class="val skip">${skipped}</div></div>
    <div class="kpi"><div class="lbl">Pass Rate (Executed)</div><div class="val">${passRate}%</div></div>
    <div class="kpi"><div class="lbl">Duration</div><div class="val">${(totalMs / 1000).toFixed(1)}s</div></div>
  </div>
  <div class="card">
    <h2 style="margin:0 0 10px;font-size:16px;">Category Breakdown</h2>
    <table>
      <thead><tr><th>Category</th><th>Total</th><th>Passed</th><th>Failed</th><th>Skipped</th></tr></thead>
      <tbody>${catRows}</tbody>
    </table>
  </div>
  <div class="card">
    <h2 style="margin:0 0 10px;font-size:16px;">All Test Cases (${total})</h2>
    <div class="controls">
      <input id="q" type="search" placeholder="Search ID, category, title..." oninput="filterRows()" />
      <select id="st" onchange="filterRows()">
        <option value="">All Statuses</option>
        <option value="PASS">PASS</option>
        <option value="FAIL">FAIL</option>
        <option value="SKIPPED">SKIPPED</option>
      </select>
    </div>
    <table>
      <thead><tr><th>ID</th><th>Category</th><th>Title</th><th>Status</th><th>Time</th><th>Detail / Error</th></tr></thead>
      <tbody id="rows">${rowsHtml}</tbody>
    </table>
  </div>
</div>
<script>
function filterRows(){
  var q = document.getElementById('q').value.toLowerCase();
  var st = document.getElementById('st').value;
  var trs = document.querySelectorAll('#rows tr');
  for (var i=0;i<trs.length;i++){
    var tr = trs[i];
    var okSt = !st || tr.getAttribute('data-status') === st;
    var okQ = !q || tr.innerText.toLowerCase().indexOf(q) !== -1;
    tr.style.display = (okSt && okQ) ? '' : 'none';
  }
}
</script>
</body>
</html>`;

  const htmlPath = path.join(outDir, `${filePrefix}-report.html`);
  fs.writeFileSync(htmlPath, html, 'utf8');

  return { jsonPath, csvPath, htmlPath, summary };
}

module.exports = { writeSuiteReport, escapeHtml, escapeCsv };
