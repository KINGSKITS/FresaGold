const fs = require('node:fs');
const path = require('node:path');

for (const directory of [
  'reports',
  'reports/logs',
  'reports/screenshots',
  'reports/traces',
  'reports/videos',
  'reports/temporary-videos',
]) {
  fs.mkdirSync(path.resolve(directory), { recursive: true });
}
