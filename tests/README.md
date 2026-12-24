# Find My Seat — E2E, Security & Load Test Suite (Node.js)

Unified automated testing suite for the **FMS** monorepo:

- **Web E2E (`tests/web/`)** — **400 Selenium WebDriver test cases** (Chrome headless or headed)
- **Android E2E (`tests/android/`)** — **400 Appium (WebdriverIO) test cases** targeting `com.example.mysample`
- **Vulnerability / Security (`tests/security/`)** — PHP SAST, React static checks, live HTTP header probes, and `npm audit --json`
- **Load / Performance (`tests/load/`)** — Concurrent HTTP load tests (RPS, p50/p95/p99 latency, error rate)
- **Combined Summary (`tests/build-summary.js`)** — Generates `tests/reports/summary.html` linking all downloadable HTML/JSON/CSV reports

## Quick Start (Local)

1. Start **Apache** and **MySQL** in XAMPP (so `http://localhost/findseat1/findseat/api/` is live).
2. Start the web app (`website/`):
   ```bash
   cd website
   npm install
   npm run build
   npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
   ```
3. Install test dependencies & run suites:
   ```bash
   cd tests
   npm install
   npm run test:web            # 400 Selenium WebDriver cases
   npm run test:android:dry    # Appium 400-case catalog + live shared API contracts (or `npm run test:android` with emulator + Appium running)
   npm run test:security       # Vulnerability & npm audit scan
   npm run test:load           # Node HTTP load test
   npm run report:summary      # Generates reports/summary.html
   ```

All outputs are saved under `tests/reports/` (`web/`, `android/`, `security/`, `load/`, `summary.html`).

## Running in GitHub Actions (Virtual CI)

See `.github/workflows/e2e-full-suite.yml`. It automatically:
- Spins up a virtual **MySQL 8** service loaded with `backend/sql/findseat (3).sql`
- Starts **PHP 8.2** built-in server serving `backend/api`
- Builds & previews the **React + Vite** app
- Runs **400 Selenium WebDriver** tests (headless Chrome)
- Runs **Vulnerability Audit** + **Load Test**
- Runs **400 Appium Android** tests on an Android emulator when triggered via `workflow_dispatch` with `run_android_emulator=true` (otherwise executes shared API contracts and marks device-only cases `SKIPPED`)
- Uploads all HTML/JSON/CSV reports as **downloadable GitHub Actions Artifacts** (`web-e2e-report`, `android-e2e-report`, `security-report`, `load-test-report`, `fms-combined-qa-summary`).
