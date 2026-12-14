require('dotenv').config();

const environment = (process.env.APP_ENV || 'DEV').toUpperCase();
const knownEnvironments = ['DEV', 'QA', 'UAT'];

if (!knownEnvironments.includes(environment)) {
  throw new Error(`Unsupported APP_ENV "${environment}". Use DEV, QA, or UAT.`);
}

const urls = {
  DEV: 'https://fresagold2dev.fresa.app/ords/r/fresarestful/fresagold/login_desktop',
  QA: process.env.QA_APP_URL,
  UAT: process.env.UAT_APP_URL,
};

const appUrl = process.env.APP_URL || urls[environment];
if (!appUrl) {
  throw new Error(`Set APP_URL or ${environment}_APP_URL before running tests.`);
}

const browserName = (process.env.BROWSER || 'chromium').toLowerCase();
if (!['chromium', 'firefox', 'webkit'].includes(browserName)) {
  throw new Error('BROWSER must be chromium, firefox, or webkit.');
}

const headlessValue = (process.env.HEADLESS || 'true').toLowerCase();
if (!['true', 'false'].includes(headlessValue)) {
  throw new Error('HEADLESS must be true or false.');
}

module.exports = {
  environment,
  appUrl,
  apiBaseUrl: process.env.API_BASE_URL || appUrl,
  browserName,
  headless: headlessValue === 'true',
  defaultTimeoutMs: Number(process.env.DEFAULT_TIMEOUT_MS || 15000),
};
