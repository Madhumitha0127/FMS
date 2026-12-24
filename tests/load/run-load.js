const fs = require('fs');
const path = require('path');
const config = require('../config');
const { escapeHtml, escapeCsv } = require('../reporters/html-reporter');
const { updateMasterExcel } = require('../reporters/master-excel');

function percentile(sorted, p) {
  if (!sorted.length) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[idx];
}

async function runScenario({ name, url, concurrency, durationSec }) {
  const endAt = Date.now() + durationSec * 1000;
  const latencies = [];
  const statusCounts = {};
  let errors = 0;
  let bytes = 0;

  async function worker() {
    while (Date.now() < endAt) {
      const t0 = performance.now();
      try {
        const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
        const buf = await res.arrayBuffer();
        bytes += buf.byteLength;
        const code = String(res.status);
        statusCounts[code] = (statusCounts[code] || 0) + 1;
        if (res.status >= 500) errors++;
        latencies.push(performance.now() - t0);
      } catch {
        errors++;
        statusCounts.ERR = (statusCounts.ERR || 0) + 1;
        latencies.push(performance.now() - t0);
      }
    }
  }

  const wallStart = performance.now();
  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  const wallSec = Math.max(0.001, (performance.now() - wallStart) / 1000);

  latencies.sort((a, b) => a - b);
  const totalRequests = latencies.length;
  const avg = totalRequests ? latencies.reduce((a, b) => a + b, 0) / totalRequests : 0;

  return {
    name,
    url,
    concurrency,
    durationSec,
    totalRequests,
    rps: totalRequests / wallSec,
    errorCount: errors,
    errorRate: totalRequests ? (errors / totalRequests) * 100 : 0,
    throughputKbPerSec: (bytes / 1024) / wallSec,
    minMs: latencies[0] || 0,
    avgMs: avg,
    p50Ms: percentile(latencies, 50),
    p95Ms: percentile(latencies, 95),
    p99Ms: percentile(latencies, 99),
    maxMs: latencies[latencies.length - 1] || 0,
    statusCounts,
  };
}

async function main() {
  const concurrency = config.LOAD_CONCURRENCY;
  const durationSec = config.LOAD_DURATION_SEC;
  const outDir = path.join(config.REPORTS_DIR, 'load');
  fs.mkdirSync(outDir, { recursive: true });

  console.log(`\n[LOAD TEST] Starting Node load suite (concurrency=${concurrency}, duration=${durationSec}s/scenario)...`);

  const targets = [
    { name: 'Web SPA Root (/)', url: `${config.WEB_URL}/` },
    { name: 'Web Role Select (/role-select)', url: `${config.WEB_URL}/role-select` },
    { name: 'Web Faculty Login (/faculty/login)', url: `${config.WEB_URL}/faculty/login` },
    { name: 'PHP API: check_db.php', url: `${config.API_BASE_URL}/check_db.php` },
    { name: 'PHP API: list_teachers.php', url: `${config.API_BASE_URL}/list_teachers.php` },
  ];

  const scenarios = [];
  for (const t of targets) {
    const res = await runScenario({ ...t, concurrency, durationSec });
    scenarios.push(res);
    console.log(
      `[LOAD TEST] ${res.name} -> req=${res.totalRequests} rps=${res.rps.toFixed(1)} p95=${res.p95Ms.toFixed(1)}ms err=${res.errorRate.toFixed(2)}%`
    );
  }

  const totalRequests = scenarios.reduce((s, x) => s + x.totalRequests, 0);
  const totalErrors = scenarios.reduce((s, x) => s + x.errorCount, 0);
  const avgRps = scenarios.reduce((s, x) => s + x.rps, 0) / scenarios.length;

  const report = {
    generatedAt: new Date().toISOString(),
    config: { concurrency, durationSec, webUrl: config.WEB_URL, apiBaseUrl: config.API_BASE_URL },
    overall: {
      totalRequests,
      totalErrors,
      errorRate: totalRequests ? (totalErrors / totalRequests) * 100 : 0,
      avgRps,
    },
    scenarios,
  };

  const jsonPath = path.join(outDir, 'load-results.json');
  fs.writeFileSync(jsonPath, JSON.stringify(report, null, 2), 'utf8');

  const csvHeader = ['Scenario', 'URL', 'Concurrency', 'Requests', 'RPS', 'Errors', 'ErrorRate%', 'AvgMs', 'P50Ms', 'P95Ms', 'P99Ms', 'MaxMs', 'KBps'];
  const csvRows = scenarios.map((s) =>
    [s.name, s.url, s.concurrency, s.totalRequests, s.rps.toFixed(1), s.errorCount, s.errorRate.toFixed(2), s.avgMs.toFixed(1), s.p50Ms.toFixed(1), s.p95Ms.toFixed(1), s.p99Ms.toFixed(1), s.maxMs.toFixed(1), s.throughputKbPerSec.toFixed(1)]
      .map(escapeCsv)
      .join(',')
  );
  const csvPath = path.join(outDir, 'load-results.csv');
  fs.writeFileSync(csvPath, [csvHeader.join(','), ...csvRows].join('\n'), 'utf8');

  const rowsHtml = scenarios
    .map(
      (s) => `
      <tr>
        <td><strong>${escapeHtml(s.name)}</strong><div class="sub">${escapeHtml(s.url)}</div></td>
        <td class="mono">${s.totalRequests}</td>
        <td class="mono">${s.rps.toFixed(1)}</td>
        <td class="mono">${s.avgMs.toFixed(1)}ms</td>
        <td class="mono">${s.p50Ms.toFixed(1)}ms</td>
        <td class="mono">${s.p95Ms.toFixed(1)}ms</td>
        <td class="mono">${s.p99Ms.toFixed(1)}ms</td>
        <td class="mono ${s.errorRate > 0 ? 'fail' : 'pass'}">${s.errorRate.toFixed(2)}%</td>
      </tr>`
    )
    .join('');

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>FMS Load & Performance Test Report</title>
<style>
  body { margin:0; font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif; background:#f0f8ff; color:#0a2540; padding:24px; }
  .wrap { max-width:1280px; margin:0 auto; }
  .hero { background:linear-gradient(135deg,#0a2540,#0f766e); color:#fff; padding:24px 28px; border-radius:16px; margin-bottom:20px; }
  .hero h1 { margin:0 0 6px; font-size:24px; }
  .grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(180px,1fr)); gap:12px; margin-bottom:20px; }
  .kpi { background:#fff; border-radius:12px; padding:16px; box-shadow:0 2px 10px rgba(10,37,64,.07); }
  .kpi .lbl { font-size:12px; color:#5f6a7a; text-transform:uppercase; }
  .kpi .val { font-size:26px; font-weight:700; margin-top:4px; }
  .card { background:#fff; border-radius:14px; padding:18px; box-shadow:0 2px 10px rgba(10,37,64,.07); overflow-x:auto; }
  table { width:100%; border-collapse:collapse; font-size:13px; }
  th, td { text-align:left; padding:10px; border-bottom:1px solid #e5eef5; }
  th { font-size:11px; text-transform:uppercase; color:#5f6a7a; background:#f8fbfe; }
  .mono { font-family:ui-monospace,Consolas,monospace; }
  .pass { color:#0d9488; font-weight:700; } .fail { color:#dc2626; font-weight:700; }
  .sub { font-size:11px; color:#64748b; }
</style>
</head>
<body>
<div class="wrap">
  <div class="hero">
    <h1>Find My Seat — Load & Performance Report</h1>
    <p>Concurrency: ${concurrency} &bull; Duration: ${durationSec}s per scenario &bull; Generated ${escapeHtml(report.generatedAt)}</p>
  </div>
  <div class="grid">
    <div class="kpi"><div class="lbl">Total Requests</div><div class="val">${totalRequests}</div></div>
    <div class="kpi"><div class="lbl">Avg RPS</div><div class="val">${avgRps.toFixed(1)}</div></div>
    <div class="kpi"><div class="lbl">Total Errors</div><div class="val ${totalErrors > 0 ? 'fail' : 'pass'}">${totalErrors}</div></div>
    <div class="kpi"><div class="lbl">Error Rate</div><div class="val ${report.overall.errorRate > 0 ? 'fail' : 'pass'}">${report.overall.errorRate.toFixed(2)}%</div></div>
  </div>
  <div class="card">
    <table>
      <thead><tr><th>Scenario</th><th>Requests</th><th>RPS</th><th>Avg</th><th>P50</th><th>P95</th><th>P99</th><th>Error Rate</th></tr></thead>
      <tbody>${rowsHtml}</tbody>
    </table>
  </div>
</div>
</body>
</html>`;

  const htmlPath = path.join(outDir, 'load-report.html');
  fs.writeFileSync(htmlPath, html, 'utf8');
  console.log(`[LOAD TEST] Reports: ${htmlPath}\n            ${jsonPath}\n            ${csvPath}`);

  const xlsxPath = await updateMasterExcel({ trigger: 'load-test' });
  console.log(`[LOAD TEST] Master Excel updated: ${xlsxPath}`);
}

main().catch((err) => {
  console.error('[LOAD TEST] Fatal error:', err);
  process.exit(1);
});
