const path = require('path');
try {
  require('dotenv').config({ path: path.join(__dirname, '.env') });
} catch {
  // dotenv optional if env vars are injected by CI
}

const ROOT_DIR = path.resolve(__dirname, '..');

module.exports = {
  ROOT_DIR,
  BACKEND_DIR: path.join(ROOT_DIR, 'backend'),
  WEBSITE_DIR: path.join(ROOT_DIR, 'website'),
  ANDROID_DIR: path.join(ROOT_DIR, 'frontend'),
  REPORTS_DIR: path.join(__dirname, 'reports'),

  WEB_URL: (process.env.WEB_URL || 'http://127.0.0.1:4173').replace(/\/$/, ''),
  API_BASE_URL: (process.env.API_BASE_URL || 'http://localhost/findseat1/findseat/api').replace(/\/$/, ''),
  HEADLESS: process.env.HEADLESS !== 'false',
  BROWSER: process.env.BROWSER || 'chrome',
  WEB_TIMEOUT_MS: Number(process.env.WEB_TIMEOUT_MS || 12000),

  APPIUM_HOST: process.env.APPIUM_HOST || '127.0.0.1',
  APPIUM_PORT: Number(process.env.APPIUM_PORT || 4723),
  APPIUM_PATH: process.env.APPIUM_PATH || '/',
  ANDROID_DEVICE_NAME: process.env.ANDROID_DEVICE_NAME || 'Android Emulator',
  ANDROID_PLATFORM_VERSION: process.env.ANDROID_PLATFORM_VERSION || '',
  ANDROID_APP_PATH:
    process.env.ANDROID_APP_PATH ||
    path.join(ROOT_DIR, 'frontend', 'app', 'build', 'outputs', 'apk', 'debug', 'app-debug.apk'),
  ANDROID_APP_PACKAGE: process.env.ANDROID_APP_PACKAGE || 'com.example.mysample',
  ANDROID_APP_ACTIVITY: process.env.ANDROID_APP_ACTIVITY || '.SplashActivity',

  LOAD_CONCURRENCY: Number(process.env.LOAD_CONCURRENCY || 15),
  LOAD_DURATION_SEC: Number(process.env.LOAD_DURATION_SEC || 5),

  TEST_FACULTY: {
    email: process.env.TEST_FACULTY_EMAIL || 'e2e_faculty@example.com',
    password: process.env.TEST_FACULTY_PASSWORD || 'Test@12345',
    name: process.env.TEST_FACULTY_NAME || 'E2E Faculty',
  },
  TEST_STUDENT: {
    email: process.env.TEST_STUDENT_EMAIL || 'e2e_student@example.com',
    password: process.env.TEST_STUDENT_PASSWORD || 'Test@12345',
    name: process.env.TEST_STUDENT_NAME || 'E2E Student',
    roll: process.env.TEST_STUDENT_ROLL || '23MCA001',
  },
};
