const { test } = require('node:test');
const assert = require('node:assert/strict');
const { getLoginData } = require('../../src/utils/testData');
const { redact } = require('../../src/utils/logger');

function restoreEnvironment(t, names) {
  const previous = Object.fromEntries(names.map((name) => [name, process.env[name]]));
  t.after(() => {
    for (const [name, value] of Object.entries(previous)) {
      if (value === undefined) {
        delete process.env[name];
      } else {
        process.env[name] = value;
      }
    }
  });
}

test('login fixture resolves credentials from environment variables', (t) => {
  restoreEnvironment(t, ['USERNAME', 'PASSWORD']);
  process.env.USERNAME = 'synthetic-user';
  process.env.PASSWORD = 'synthetic-password';

  assert.deepEqual(getLoginData('valid'), {
    username: 'synthetic-user',
    password: 'synthetic-password',
  });
});

test('missing credential variables fail explicitly', (t) => {
  restoreEnvironment(t, ['USERNAME']);
  delete process.env.USERNAME;

  assert.throws(() => getLoginData('valid'), /Missing required environment variable USERNAME/);
});

test('negative empty-credential fixture does not require environment secrets', () => {
  assert.deepEqual(getLoginData('negative.empty-credentials'), {
    username: '',
    password: '',
    expectedErrorPattern: 'required|enter|empty|missing',
  });
});

test('logger redacts credential fields and inline credential values', () => {
  assert.deepEqual(
    redact({
      username: 'synthetic-user',
      password: 'synthetic-password',
      nested: { token: 'secret-token' },
      details: 'password=synthetic-password',
    }),
    {
      username: '[REDACTED]',
      password: '[REDACTED]',
      nested: { token: '[REDACTED]' },
      details: 'password=[REDACTED]',
    },
  );
});
