const fs = require('node:fs');
const path = require('node:path');

const loginData = JSON.parse(
  fs.readFileSync(path.join(__dirname, '../../TestData/Login.json'), 'utf8'),
);

function resolveEnvironmentValues(value, keyPath) {
  if (Array.isArray(value)) {
    return value.map((item, index) => resolveEnvironmentValues(item, `${keyPath}[${index}]`));
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        resolveEnvironmentValues(item, `${keyPath}.${key}`),
      ]),
    );
  }
  if (typeof value !== 'string') {
    return value;
  }

  const reference = value.match(/^\{\{env:([A-Z0-9_]+)}}$/);
  if (!reference) {
    return value;
  }

  const [, variable] = reference;
  if (!process.env[variable]) {
    throw new Error(`Missing required environment variable ${variable} for ${keyPath}.`);
  }
  return process.env[variable];
}

function getLoginData(keyPath) {
  const value = keyPath.split('.').reduce((current, key) => current?.[key], loginData);
  if (!value || typeof value !== 'object') {
    throw new Error(`Login test data "${keyPath}" was not found in TestData/Login.json.`);
  }
  return resolveEnvironmentValues(value, `Login.${keyPath}`);
}

module.exports = { getLoginData };
