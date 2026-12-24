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

function addCaseSheet(wb, sheetName, data, headerColor = 'FF1F87BA') {
  const ws = wb.addWorksheet(sheetName, { views: [{ state: 'frozen', ySplit: 1 }] });
  ws.columns = [
    { header: 'ID', key: 'id', width: 12 },
    { header: 'Category', key: 'category', width: 32 },
    { header: 'Title', key: 'title', width: 54 },
    { header: 'Status', key: 'status', width: 12 },
    { header: 'Duration (ms)', key: 'durationMs', width: 15 },
    { header: 'Error / Note', key: 'detail', width: 52 },
  ];
  styleHeaderRow(ws.getRow(1), headerColor);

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

  const historyRows = [];
  if (fs.existsSync(MASTER_XLSX_PATH)) {
    try {
      const prevWb = new ExcelJS.Workbook();
      await prevWb.xlsx.readFile(MASTER_XLSX_PATH);
      const prevHist = prevWb.getWorksheet('Run History');
      if (prevHist) {
        prevHist.eachRow((row, rowNumber) => {
          if (rowNumber > 1) historyRows.push(row.values.slice(1));
        });
      }
    } catch {
      // Regenerate cleanly if unreadable
    }
  }

  const nowIso = new Date().toISOString();
  historyRows.push([
    nowIso,
    trigger,
    web ? `${web.passed}/${web.total} (${web.failed} fail)` : 'N/A',
    android ? `${android.passed}/${android.total} (${android.skipped} skip)` : 'N/A',
    security ? `${security.passed ?? 0}/${security.total ?? 0} (${security.failed ?? 0} fail)` : 'N/A',
    load ? `${load.passed ?? 0}/${load.total ?? 0} (${load.failed ?? 0} fail)` : 'N/A',
  ]);

  const suites = [
    { name: 'Appium', data: android },
    { name: 'Selenium', data: web },
    { name: 'Load', data: load },
    { name: 'Security', data: security },
  ];

  const totalDesigned = suites.reduce((s, x) => s + (x.data?.total ?? 0), 0);
  const totalPassed = suites.reduce((s, x) => s + (x.data?.passed ?? 0), 0);
  const totalFailed = suites.reduce((s, x) => s + (x.data?.failed ?? 0), 0);
  const totalSkipped = suites.reduce((s, x) => s + (x.data?.skipped ?? 0), 0);
  const totalExecuted = totalPassed + totalFailed;
  const passRate = totalExecuted > 0 ? ((totalPassed / totalExecuted) * 100).toFixed(2) : '0.00';

  const wb = new ExcelJS.Workbook();
  wb.creator = 'FMS Automated QA Suite';
  wb.created = new Date();
  wb.modified = new Date();

  // --- Sheet 1: Summary (matches GitHub Actions table format) ---
  const summaryWs = wb.addWorksheet('Summary');
  summaryWs.mergeCells('A1:F1');
  const titleCell = summaryWs.getCell('A1');
  titleCell.value = 'Find My Seat — Master Test Report';
  titleCell.font = { bold: true, size: 16, color: { argb: 'FFFFFFFF' } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0A2540' } };
  titleCell.alignment = { vertical: 'middle', indent: 1 };
  summaryWs.getRow(1).height = 34;

  summaryWs.mergeCells('A2:F2');
  const subCell = summaryWs.getCell('A2');
  subCell.value = `Last Updated: ${nowIso}  |  Trigger: ${trigger}`;
  subCell.font = { italic: true, size: 10, color: { argb: 'FF475569' } };
  subCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF0F8FF' } };
  summaryWs.getRow(2).height = 20;

  // Metric / Value table
  styleHeaderRow(summaryWs.getRow(4), 'FF1F87BA');
  summaryWs.getRow(4).values = ['Metric', 'Value'];
  const metrics = [
    ['Total Unique Designed', totalDesigned],
    ['Executed', totalExecuted],
    ['Passed', totalPassed],
    ['Failed', totalFailed],
    ['Blocked', 0],
    ['Skipped', totalSkipped],
    ['Pass Rate', `${passRate}%`],
  ];
  metrics.forEach((m) => {
    const r = summaryWs.addRow(m);
    r.eachCell((c) => {
      c.border = { bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } } };
    });
  });

  // Suite Breakdown table
  summaryWs.addRow([]);
  const sbTitle = summaryWs.addRow(['Suite Breakdown']);
  sbTitle.getCell(1).font = { bold: true, size: 13, color: { argb: 'FF0A2540' } };
  const sbHdr = summaryWs.addRow(['Suite', 'Total', 'Passed', 'Failed', 'Blocked', 'Skipped']);
  styleHeaderRow(sbHdr, 'FF0A2540');

  for (const s of suites) {
    const r = summaryWs.addRow([
      s.name,
      s.data?.total ?? 0,
      s.data?.passed ?? 0,
      s.data?.failed ?? 0,
      0,
      s.data?.skipped ?? 0,
    ]);
    r.eachCell((c) => {
      c.border = { bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } } };
    });
  }

  summaryWs.columns = [
    { width: 26 },
    { width: 14 },
    { width: 14 },
    { width: 14 },
    { width: 14 },
    { width: 14 },
  ];

  // --- Sheet 2-5: All 1,600 Test Cases ---
  addCaseSheet(wb, 'Selenium (400)', web, 'FF1F87BA');
  addCaseSheet(wb, 'Appium (400)', android, 'FF0D9488');
  addCaseSheet(wb, 'Security (400)', security, 'FF7F1D1D');
  addCaseSheet(wb, 'Load (400)', load, 'FF1D4ED8');

  // --- Sheet 6: Security Findings Summary ---
  const secWs = wb.addWorksheet('Security Findings', { views: [{ state: 'frozen', ySplit: 1 }] });
  secWs.columns = [
    { header: 'ID', key: 'id', width: 11 },
    { header: 'Severity', key: 'severity', width: 12 },
    { header: 'Category', key: 'category', width: 26 },
    { header: 'Target', key: 'target', width: 34 },
    { header: 'Title', key: 'title', width: 42 },
    { header: 'Detail', key: 'detail', width: 44 },
    { header: 'Remediation', key: 'remediation', width: 44 },
  ];
  styleHeaderRow(secWs.getRow(1), 'FF7F1D1D');
  for (const f of security?.findings || []) {
    const row = secWs.addRow(f);
    const sevCell = row.getCell('severity');
    const c = statusColors(f.severity);
    sevCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: c.bg } };
    sevCell.font = { bold: true, color: { argb: c.fg } };
  }

  // --- Sheet 7: Load Scenarios ---
  const loadWs = wb.addWorksheet('Load Scenarios', { views: [{ state: 'frozen', ySplit: 1 }] });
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

  // --- Sheet 8: Run History ---
  const histWs = wb.addWorksheet('Run History', { views: [{ state: 'frozen', ySplit: 1 }] });
  histWs.columns = [
    { header: 'Timestamp (UTC)', width: 26 },
    { header: 'Updated By', width: 18 },
    { header: 'Selenium', width: 22 },
    { header: 'Appium', width: 22 },
    { header: 'Security', width: 22 },
    { header: 'Load', width: 22 },
  ];
  styleHeaderRow(histWs.getRow(1), 'FF334155');
  for (const hr of historyRows.slice(-100)) {
    histWs.addRow(hr);
  }

  await wb.xlsx.writeFile(MASTER_XLSX_PATH);
  return MASTER_XLSX_PATH;
}

module.exports = { updateMasterExcel, MASTER_XLSX_PATH };
