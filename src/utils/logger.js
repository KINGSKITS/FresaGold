const sensitiveKey = /password|username|token|authorization|cookie|secret/i;
const sensitiveText = /\b(password|username|token|authorization|cookie|secret)(\s*[=:]\s*)([^\s,;]+)/gi;

function redact(value, key = '') {
  if (sensitiveKey.test(key)) {
    return '[REDACTED]';
  }
  if (typeof value === 'string') {
    return value.replace(sensitiveText, '$1$2[REDACTED]');
  }
  if (Array.isArray(value)) {
    return value.map((item) => redact(item));
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([childKey, childValue]) => [
        childKey,
        redact(childValue, childKey),
      ]),
    );
  }
  return value;
}

function createLogger(scenarioName) {
  const entries = [];

  function write(level, message, details = {}) {
    const entry = {
      timestamp: new Date().toISOString(),
      level,
      scenario: scenarioName,
      message,
      ...redact(details),
    };
    entries.push(entry);
    process.stdout.write(`${JSON.stringify(entry)}\n`);
  }

  return {
    entries,
    info: (message, details) => write('INFO', message, details),
    warn: (message, details) => write('WARN', message, details),
    error: (message, details) => write('ERROR', message, details),
  };
}

module.exports = { createLogger, redact };
