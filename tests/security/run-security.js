const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const config = require('../config');
const { escapeHtml } = require('../reporters/html-reporter');
const { updateMasterExcel } = require('../reporters/master-excel');

function walkFiles(dir, exts, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', 'dist', 'build', '.gradle', 'uploads'].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, exts, out);
    else if (exts.includes(path.extname(entry.name).toLowerCase())) out.push(full);
  }
  return out;
}

async function run() {
  const outDir = path.join(config.REPORTS_DIR, 'security');
  fs.mkdirSync(outDir, { recursive: true });
  const findings = [];
  let checksRun = 0;

  const add = (severity, category, target, title, detail, remediation) => {
    findings.push({ severity, category, target, title, detail, remediation });
  };

  console.log('\n[SECURITY] Running static & live vulnerability audit...');

  // 1. Static PHP Backend SAST
  const phpFiles = walkFiles(config.BACKEND_DIR, ['.php']);
  for (const file of phpFiles) {
    const rel = path.relative(config.ROOT_DIR, file).replace(/\\/g, '/');
    const content = fs.readFileSync(file, 'utf8');
    checksRun += 6;

    if (/debug_|test_login_response|setup_test_image/i.test(path.basename(file))) {
      add('MEDIUM', 'Exposed Debug Script', rel, 'Debug/test PHP endpoint in API folder', 'Utility or debug script may leak database/account internals if deployed.', 'Remove or restrict access before production deployment.');
    }

    if (/\$(?:_POST|_GET|_REQUEST)\[.*?\].*?(?:SELECT|INSERT|UPDATE|DELETE)|->query\s*\(\s*["'][^"']*\$/is.test(content)) {
      add('HIGH', 'SQL Injection Risk', rel, 'Potential unsanitized SQL interpolation detected', 'Detected dynamic variable inside ->query() or SQL string.', 'Use prepared statements ($conn->prepare + bind_param) consistently.');
    }

    if (/Access-Control-Allow-Origin:\s*\*/i.test(content)) {
      add('LOW', 'CORS Configuration', rel, 'Wildcard CORS header Access-Control-Allow-Origin: *', 'Allows any origin to read responses from this endpoint.', 'Restrict allowed origins to your production web domain.');
    }

    if (path.basename(file) === 'upload_attendance_images.php' && !/Access-Control-Allow-Origin/i.test(content)) {
      add('LOW', 'CORS Configuration', rel, 'Missing CORS header on upload endpoint', 'Direct cross-origin browser requests will be blocked without a proxy.', 'Add explicit Access-Control-Allow-Origin header if exposing directly.');
    }

    if (path.basename(file) === 'student_login.php' && /===\s*\$password|\$password\s*===/i.test(content)) {
      add('HIGH', 'Weak Auth / Plaintext Fallback', rel, 'Plaintext password comparison fallback detected', 'Endpoint accepts unhashed plaintext passwords alongside password_verify().', 'Migrate all passwords to bcrypt/argon2 and remove plaintext checks.');
    }

    if (path.basename(file) === 'forgotpassword.php' && !/otp|token|reset_token/i.test(content)) {
      add('CRITICAL', 'Broken Access Control', rel, 'Password reset without OTP or verification token', 'Anyone who knows a user email can overwrite their password directly.', 'Implement time-limited signed reset tokens sent via verified email/OTP.');
    }

    if (/move_uploaded_file\s*\(/i.test(content) && !/finfo|mime_content_type|getimagesize/i.test(content)) {
      add('MEDIUM', 'File Upload Validation', rel, 'File upload without MIME/content inspection', 'Relying only on filename/extension risks malicious file uploads.', 'Validate MIME type with finfo_file/getimagesize and enforce size limits.');
    }

    if (path.basename(file) === 'config.php' && /\$pass\s*=\s*["']\s*["']/.test(content)) {
      add('MEDIUM', 'Hardcoded Empty DB Credentials', rel, 'MySQL root user with empty password in config.php', 'Default XAMPP credentials are insecure outside local development.', 'Move DB credentials to environment variables and use a dedicated DB user.');
    }
  }

  // 2. React / TypeScript static checks
  const webFiles = walkFiles(path.join(config.WEBSITE_DIR, 'src'), ['.ts', '.tsx', '.js', '.jsx']);
  for (const file of webFiles) {
    const rel = path.relative(config.ROOT_DIR, file).replace(/\\/g, '/');
    const content = fs.readFileSync(file, 'utf8');
    checksRun += 3;

    if (/dangerouslySetInnerHTML|innerHTML\s*=/.test(content)) {
      add('HIGH', 'XSS Risk', rel, 'Direct HTML injection API used', 'Potential cross-site scripting vector if untrusted data is rendered.', 'Use safe React JSX escaping or sanitize with DOMPurify.');
    }
    if (/eval\s*\(|new Function\s*\(/.test(content)) {
      add('HIGH', 'Code Injection', rel, 'Dynamic code execution (eval/Function) found', 'Increases XSS and injection risk.', 'Remove eval/new Function.');
    }
    if (/localStorage\.setItem/.test(content) && /AUTH_SESSION/.test(content)) {
      add('INFO', 'Session Storage', rel, 'Auth session persisted in browser localStorage', 'Accessible to any JavaScript running on the origin (XSS impact).', 'Prefer HttpOnly Secure cookies once backend supports server sessions.');
    }
  }

  // 3. Live HTTP Header & Endpoint Probes
  const liveTargets = [
    { name: 'Web App Root', url: `${config.WEB_URL}/` },
    { name: 'PHP API list_teachers.php', url: `${config.API_BASE_URL}/list_teachers.php` },
  ];
  for (const t of liveTargets) {
    checksRun++;
    try {
      const res = await fetch(t.url, { signal: AbortSignal.timeout(4000) });
      const hdrs = res.headers;
      if (!hdrs.get('x-content-type-options')) {
        add('LOW', 'Missing Security Header', t.url, `${t.name} missing X-Content-Type-Options`, 'Browser MIME-sniffing protection header not set.', 'Add X-Content-Type-Options: nosniff.');
      }
      if (!hdrs.get('x-frame-options') && !hdrs.get('content-security-policy')) {
        add('MEDIUM', 'Missing Security Header', t.url, `${t.name} missing X-Frame-Options / CSP`, 'Page/API lacks clickjacking protection headers.', 'Set X-Frame-Options: SAMEORIGIN and a Content-Security-Policy.');
      }
      const powered = hdrs.get('x-powered-by');
      if (powered) {
        add('LOW', 'Information Disclosure', t.url, `Exposes X-Powered-By: ${powered}`, 'Reveals server runtime version.', 'Disable expose_php in php.ini / hide X-Powered-By.');
      }
    } catch {
      add('INFO', 'Live Probe Skipped', t.url, `${t.name} unreachable during live scan`, 'Server was not running during security probe.', 'Start web server and XAMPP to enable live header checks.');
    }
  }

  // 4. npm audit for website/
  let npmAuditSummary = null;
  try {
    const out = execSync('npm.cmd audit --json', { cwd: config.WEBSITE_DIR, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    fs.writeFileSync(path.join(outDir, 'npm-audit-website.json'), out, 'utf8');
    npmAuditSummary = JSON.parse(out).metadata?.vulnerabilities || null;
  } catch (err) {
    // npm audit exits non-zero when vulns exist; stdout still holds JSON
    const stdout = err.stdout ? err.stdout.toString() : '';
    if (stdout.trim().startsWith('{')) {
      fs.writeFileSync(path.join(outDir, 'npm-audit-website.json'), stdout, 'utf8');
      try {
        npmAuditSummary = JSON.parse(stdout).metadata?.vulnerabilities || null;
      } catch {}
    } else {
      // Fallback for Linux CI where npm is used instead of npm.cmd
      try {
        const out2 = execSync('npm audit --json', { cwd: config.WEBSITE_DIR, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
        fs.writeFileSync(path.join(outDir, 'npm-audit-website.json'), out2, 'utf8');
        npmAuditSummary = JSON.parse(out2).metadata?.vulnerabilities || null;
      } catch (err2) {
        const s2 = err2.stdout ? err2.stdout.toString() : '';
        if (s2.trim().startsWith('{')) {
          fs.writeFileSync(path.join(outDir, 'npm-audit-website.json'), s2, 'utf8');
          try { npmAuditSummary = JSON.parse(s2).metadata?.vulnerabilities || null; } catch {}
        }
      }
    }
  }
  if (npmAuditSummary && (npmAuditSummary.high > 0 || npmAuditSummary.critical > 0)) {
    add(
      npmAuditSummary.critical > 0 ? 'CRITICAL' : 'HIGH',
      'Dependency Vulnerability',
      'website/package.json',
      `npm audit found ${npmAuditSummary.total ?? 0} vulnerabilities`,
      `Critical=${npmAuditSummary.critical || 0}, High=${npmAuditSummary.high || 0}, Moderate=${npmAuditSummary.moderate || 0}, Low=${npmAuditSummary.low || 0}`,
      'Review website/npm-audit-website.json and run npm audit fix where non-breaking.'
    );
  }

  const counts = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0, INFO: 0 };
  for (const f of findings) counts[f.severity] = (counts[f.severity] || 0) + 1;

  const report = {
    generatedAt: new Date().toISOString(),
    checksRun,
    counts,
    npmAuditWebsite: npmAuditSummary,
    findings,
  };

  const jsonPath = path.join(outDir, 'security-results.json');
  fs.writeFileSync(jsonPath, JSON.stringify(report, null, 2), 'utf8');

  const rows = findings
    .map(
      (f) => `
      <tr>
        <td><span class="badge ${f.severity}">${f.severity}</span></td>
        <td>${escapeHtml(f.category)}</td>
        <td class="mono">${escapeHtml(f.target)}</td>
        <td><strong>${escapeHtml(f.title)}</strong><div class="sub">${escapeHtml(f.detail)}</div></td>
        <td>${escapeHtml(f.remediation)}</td>
      </tr>`
    )
    .join('');

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>FMS Vulnerability & Security Report</title>
<style>
  body { margin:0; font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif; background:#f0f8ff; color:#0a2540; padding:24px; }
  .wrap { max-width:1280px; margin:0 auto; }
  .hero { background:linear-gradient(135deg,#0a2540,#7f1d1d); color:#fff; padding:24px 28px; border-radius:16px; margin-bottom:20px; }
  .hero h1 { margin:0 0 6px; font-size:24px; }
  .grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(140px,1fr)); gap:12px; margin-bottom:20px; }
  .kpi { background:#fff; border-radius:12px; padding:16px; box-shadow:0 2px 10px rgba(10,37,64,.07); }
  .kpi .lbl { font-size:12px; color:#5f6a7a; text-transform:uppercase; }
  .kpi .val { font-size:28px; font-weight:700; margin-top:4px; }
  .card { background:#fff; border-radius:14px; padding:18px; box-shadow:0 2px 10px rgba(10,37,64,.07); overflow-x:auto; }
  table { width:100%; border-collapse:collapse; font-size:13px; }
  th, td { text-align:left; padding:10px; border-bottom:1px solid #e5eef5; vertical-align:top; }
  th { font-size:11px; text-transform:uppercase; color:#5f6a7a; background:#f8fbfe; }
  .badge { display:inline-block; padding:2px 8px; border-radius:999px; font-size:11px; font-weight:700; }
  .CRITICAL { background:#7f1d1d; color:#fff; } .HIGH { background:#fee2e2; color:#b91c1c; }
  .MEDIUM { background:#fef3c7; color:#b45309; } .LOW { background:#e0f2fe; color:#0369a1; }
  .INFO { background:#f1f5f9; color:#475569; }
  .mono { font-family:ui-monospace,Consolas,monospace; font-size:12px; }
  .sub { font-size:12px; color:#475569; margin-top:3px; }
</style>
</head>
<body>
<div class="wrap">
  <div class="hero">
    <h1>Find My Seat — Vulnerability & Security Audit</h1>
    <p>Checks Run: ${checksRun} &bull; Generated ${escapeHtml(report.generatedAt)}</p>
  </div>
  <div class="grid">
    <div class="kpi"><div class="lbl">Critical</div><div class="val" style="color:#7f1d1d">${counts.CRITICAL}</div></div>
    <div class="kpi"><div class="lbl">High</div><div class="val" style="color:#dc2626">${counts.HIGH}</div></div>
    <div class="kpi"><div class="lbl">Medium</div><div class="val" style="color:#d97706">${counts.MEDIUM}</div></div>
    <div class="kpi"><div class="lbl">Low</div><div class="val" style="color:#0284c7">${counts.LOW}</div></div>
    <div class="kpi"><div class="lbl">Info</div><div class="val" style="color:#64748b">${counts.INFO}</div></div>
  </div>
  <div class="card">
    <table>
      <thead><tr><th>Severity</th><th>Category</th><th>Target</th><th>Finding</th><th>Remediation</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </div>
</div>
</body>
</html>`;

  const htmlPath = path.join(outDir, 'security-report.html');
  fs.writeFileSync(htmlPath, html, 'utf8');

  console.log(`[SECURITY] DONE: ${findings.length} findings (CRIT=${counts.CRITICAL} HIGH=${counts.HIGH} MED=${counts.MEDIUM} LOW=${counts.LOW} INFO=${counts.INFO})`);
  console.log(`[SECURITY] Reports: ${htmlPath}\n           ${jsonPath}`);

  const xlsxPath = await updateMasterExcel({ trigger: 'security-audit' });
  console.log(`[SECURITY] Master Excel updated: ${xlsxPath}`);
}

run().catch((err) => {
  console.error('[SECURITY] Fatal error:', err);
  process.exit(1);
});
