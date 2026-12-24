const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');
const { REPORTS_DIR } = require('../config');

const MASTER_XLSX_PATH = path.join(REPORTS_DIR, 'FMS-Master-Test-Report.xlsx');

function readJson(relPath) {
  const full = path.join(REPORTS_DIR, relPath);
  if (!fs.existsSync(full)) return null;
  try {
    return JSON.parse(fs.readFileSync(full, 'utf8'));
  } catch {
    return null;
  }
}

function styleHeaderRow(row, bgArgb = 'FF0A2540') {
  row.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgArgb } };
    cell.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
    cell.border = {
      top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    };
  });
  row.height = 24;
}

function statusColors(val) {
  const s = String(val || '').toUpperCase();
  if (s === 'PASS') return { bg: 'FFCCFBF1', fg: 'FF0F766E' };
  if (s === 'FAIL' || s === 'CRITICAL') return { bg: 'FFFEE2E2', fg: 'FFB91C1C' };
  if (s === 'HIGH') return { bg: 'FFFFEDD5', fg: 'FFC2410C' };
  if (s === 'SKIPPED' || s === 'MEDIUM') return { bg: 'FFFEF3C7', fg: 'FFB45309' };
  if (s === 'LOW') return { bg: 'FFE0F2FE', fg: 'FF0369A1' };
  return { bg: 'FFF1F5F9', fg: 'FF475569' };
}

function addCaseSheet(wb, sheetName, data) {
  const ws = wb.addWorksheet(sheetName, { views: [{ state: 'frozen', ySplit: 1 }] });
  ws.columns = [
    { header: 'ID', key: 'id', width: 12 },
    { header: 'Category', key: 'category', width: 32 },
    { header: 'Title', key: 'title', width: 54 },
    { header: 'Status', key: 'status', width: 12 },
    { header: 'Duration (ms)', key: 'durationMs', width: 15 },
    { header: 'Error / Note', key: 'detail', width: 52 },
  ];
  styleHeaderRow(ws.getRow(1), 'FF1F87BA');

  const results = data?.results || [];
  for (const r of results) {
    const row = ws.addRow({
      id: r.id,
      category: r.category,
      title: r.title,
      status: r.status,
      durationMs: r.durationMs ?? 0,
      detail: r.error || r.note || '',
    });
    const stCell = row.getCell('status');
    const colors = statusColors(r.status);
    stCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: colors.bg } };
    stCell.font = { bold: true, color: { argb: colors.fg } };
    stCell.alignment = { horizontal: 'center', vertical: 'middle' };
  }

  ws.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: Math.max(1, results.length + 1), column: 6 },
  };
  return ws;
}

async function updateMasterExcel({ trigger = 'manual' } = {}) {
  fs.mkdirSync(REPORTS_DIR, { recursive: true });

  const web = readJson('web/web-e2e-results.json');
  const android = readJson('android/android-e2e-results.json');
  const security = readJson('security/security-results.json');
  const load = readJson('load/load-results.json');

  // Preserve previous Run History rows if workbook already exists
  const historyRows = [];
  if (fs.existsSync(MASTER_XLSX_PATH)) {
    try {
      const prevWb = new ExcelJS.Workbook();
      await prevWb.xlsx.readFile(MASTER_XLSX_PATH);
      const prevSummary = prevWb.getWorksheet('Run History');
      if (prevSummary) {
        prevSummary.eachRow((row, rowNumber) => {
          if (rowNumber > 1) {
            historyRows.push(row.values.slice(1));
          }
        });
      }
    } catch {
      // Ignore unreadable prior workbook and regenerate cleanly
    }
  }

  const nowIso = new Date().toISOString();
  historyRows.push([
    nowIso,
    trigger,
    web ? `${web.passed}/${web.total} (${web.failed} fail)` : 'N/A',
    android ? `${android.passed}/${android.total} (${android.skipped} skip)` : 'N/A',
    security ? `${security.findings.length} (C:${security.counts.CRITICAL || 0} H:${security.counts.HIGH || 0})` : 'N/A',
    load ? `${load.overall.totalRequests} req @ ${load.overall.avgRps.toFixed(1)} RPS` : 'N/A',
  ]);

  const wb = new ExcelJS.Workbook();
  wb.creator = 'FMS Automated QA Suite';
  wb.created = new Date();
  wb.modified = new Date();

  // --- Sheet 1: Summary ---
  const summaryWs = wb.addWorksheet('Summary', { views: [{ state: 'frozen', ySplit: 3 }] });
  summaryWs.mergeCells('A1:H1');
  const titleCell = summaryWs.getCell('A1');
  titleCell.value = 'Find My Seat (FMS) — Master QA Test Report';
  titleCell.font = { bold: true, size: 16, color: { argb: 'FFFFFFFF' } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0A2540' } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  summaryWs.getRow(1).height = 34;

  summaryWs.mergeCells('A2:H2');
  const subCell = summaryWs.getCell('A2');
  subCell.value = `Last Updated: ${nowIso}  |  Trigger: ${trigger}`;
  subCell.font = { italic: true, size: 10, color: { argb: 'FF475569' } };
  subCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF0F8FF' } };
  summaryWs.getRow(2).height = 20;

  const hdr = summaryWs.getRow(3);
  hdr.values = ['Suite', 'Total', 'Passed', 'Failed', 'Skipped', 'Rate / Metric', 'Duration (s)', 'Last Generated'];
  styleHeaderRow(hdr, 'FF1F87BA');

  summaryWs.columns = [
    { width: 28 },
    { width: 12 },
    { width: 12 },
    { width: 12 },
    { width: 12 },
    { width: 22 },
    { width: 14 },
    { width: 26 },
  ];

  const addSumRow = (arr) => {
    const r = summaryWs.addRow(arr);
    r.eachCell((c) => {
      c.border = {
        bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
      };
      c.alignment = { vertical: 'middle' };
    });
    return r;
  };

  addSumRow([
    'Web E2E (Selenium)',
    web?.total ?? 0,
    web?.passed ?? 0,
    web?.failed ?? 0,
    web?.skipped ?? 0,
    web ? `${web.passRate}% pass` : 'Not run yet',
    web ? Number((web.durationMs / 1000).toFixed(1)) : 0,
    web?.generatedAt ?? '-',
  ]);
  addSumRow([
    'Android E2E (Appium)',
    android?.total ?? 0,
    android?.passed ?? 0,
    android?.failed ?? 0,
    android?.skipped ?? 0,
    android ? `${android.passRate}% pass (executed)` : 'Not run yet',
    android ? Number((android.durationMs / 1000).toFixed(1)) : 0,
    android?.generatedAt ?? '-',
  ]);
  addSumRow([
    'Security / Vulnerability Audit',
    security?.findings?.length ?? 0,
    security?.checksRun ?? 0,
    (security?.counts?.CRITICAL ?? 0) + (security?.counts?.HIGH ?? 0),
    security?.counts?.MEDIUM ?? 0,
    security ? `C:${security.counts.CRITICAL || 0} H:${security.counts.HIGH || 0} M:${security.counts.MEDIUM || 0} L:${security.counts.LOW || 0}` : 'Not run yet',
    0,
    security?.generatedAt ?? '-',
  ]);
  addSumRow([
    'Load & Performance Test',
    load?.overall?.totalRequests ?? 0,
    load ? load.overall.totalRequests - load.overall.totalErrors : 0,
    load?.overall?.totalErrors ?? 0,
    0,
    load ? `${load.overall.avgRps.toFixed(1)} RPS / ${load.overall.errorRate.toFixed(2)}% err` : 'Not run yet',
    load ? load.scenarios.length * (load.config?.durationSec || 5) : 0,
    load?.generatedAt ?? '-',
  ]);

  // --- Sheet 2 & 3: Web E2E & Android E2E ---
  addCaseSheet(wb, 'Web E2E (400)', web);
  addCaseSheet(wb, 'Android E2E (400)', android);

  // --- Sheet 4: Security Findings ---
  const secWs = wb.addWorksheet('Security Findings', { views: [{ state: 'frozen', ySplit: 1 }] });
  secWs.columns = [
    { header: 'Severity', key: 'severity', width: 12 },
    { header: 'Category', key: 'category', width: 26 },
    { header: 'Target', key: 'target', width: 38 },
    { header: 'Title', key: 'title', width: 42 },
    { header: 'Detail', key: 'detail', width: 48 },
    { header: 'Remediation', key: 'remediation', width: 48 },
  ];
  styleHeaderRow(secWs.getRow(1), 'FF7F1D1D');
  for (const f of security?.findings || []) {
    const row = secWs.addRow(f);
    const sevCell = row.getCell('severity');
    const c = statusColors(f.severity);
    sevCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: c.bg } };
    sevCell.font = { bold: true, color: { argb: c.fg } };
    sevCell.alignment = { horizontal: 'center', vertical: 'middle' };
  }
  secWs.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: Math.max(1, (security?.findings?.length || 0) + 1), column: 6 },
  };

  // --- Sheet 5: Load Test ---
  const loadWs = wb.addWorksheet('Load Test', { views: [{ state: 'frozen', ySplit: 1 }] });
  loadWs.columns = [
    { header: 'Scenario', key: 'name', width: 32 },
    { header: 'URL', key: 'url', width: 46 },
    { header: 'Concurrency', key: 'concurrency', width: 13 },
    { header: 'Requests', key: 'totalRequests', width: 12 },
    { header: 'RPS', key: 'rps', width: 11 },
    { header: 'Errors', key: 'errorCount', width: 10 },
    { header: 'Error %', key: 'errorRate', width: 10 },
    { header: 'Avg (ms)', key: 'avgMs', width: 11 },
    { header: 'P50 (ms)', key: 'p50Ms', width: 11 },
    { header: 'P95 (ms)', key: 'p95Ms', width: 11 },
    { header: 'P99 (ms)', key: 'p99Ms', width: 11 },
    { header: 'Max (ms)', key: 'maxMs', width: 11 },
    { header: 'KB/s', key: 'throughputKbPerSec', width: 11 },
  ];
  styleHeaderRow(loadWs.getRow(1), 'FF0F766E');
  for (const s of load?.scenarios || []) {
    loadWs.addRow({
      name: s.name,
      url: s.url,
      concurrency: s.concurrency,
      totalRequests: s.totalRequests,
      rps: Number(s.rps.toFixed(1)),
      errorCount: s.errorCount,
      errorRate: Number(s.errorRate.toFixed(2)),
      avgMs: Number(s.avgMs.toFixed(1)),
      p50Ms: Number(s.p50Ms.toFixed(1)),
      p95Ms: Number(s.p95Ms.toFixed(1)),
      p99Ms: Number(s.p99Ms.toFixed(1)),
      maxMs: Number(s.maxMs.toFixed(1)),
      throughputKbPerSec: Number(s.throughputKbPerSec.toFixed(1)),
    });
  }

  // --- Sheet 6: Run History (persists across runs!) ---
  const histWs = wb.addWorksheet('Run History', { views: [{ state: 'frozen', ySplit: 1 }] });
  histWs.columns = [
    { header: 'Timestamp (UTC)', width: 26 },
    { header: 'Updated By', width: 18 },
    { header: 'Web E2E', width: 24 },
    { header: 'Android E2E', width: 26 },
    { header: 'Security Findings', width: 22 },
    { header: 'Load Test', width: 26 },
  ];
  styleHeaderRow(histWs.getRow(1), 'FF334155');
  for (const hr of historyRows.slice(-100)) {
    histWs.addRow(hr);
  }

  await wb.xlsx.writeFile(MASTER_XLSX_PATH);
  return MASTER_XLSX_PATH;
}

module.exports = { updateMasterExcel, MASTER_XLSX_PATH };
