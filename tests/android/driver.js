const { remote } = require('webdriverio');
const config = require('../config');

async function isAppiumReachable() {
  try {
    const res = await fetch(`http://${config.APPIUM_HOST}:${config.APPIUM_PORT}${config.APPIUM_PATH.replace(/\/$/, '')}/status`, {
      signal: AbortSignal.timeout(2500),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function createAndroidDriver() {
  const capabilities = {
    platformName: 'Android',
    'appium:automationName': 'UiAutomator2',
    'appium:deviceName': config.ANDROID_DEVICE_NAME,
    'appium:appPackage': config.ANDROID_APP_PACKAGE,
    'appium:appActivity': config.ANDROID_APP_ACTIVITY,
    'appium:appWaitActivity': '*',
    'appium:noReset': false,
    'appium:newCommandTimeout': 180,
    'appium:adbExecTimeout': 60000,
    'appium:uiautomator2ServerInstallTimeout': 60000,
    'appium:autoGrantPermissions': true,
  };

  if (config.ANDROID_PLATFORM_VERSION) {
    capabilities['appium:platformVersion'] = config.ANDROID_PLATFORM_VERSION;
  }
  const fs = require('fs');
  if (config.ANDROID_APP_PATH && fs.existsSync(config.ANDROID_APP_PATH)) {
    capabilities['appium:app'] = config.ANDROID_APP_PATH;
  }

  return remote({
    hostname: config.APPIUM_HOST,
    port: config.APPIUM_PORT,
    path: config.APPIUM_PATH,
    logLevel: 'error',
    capabilities,
  });
}

module.exports = { createAndroidDriver, isAppiumReachable };
