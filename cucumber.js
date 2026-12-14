require('dotenv').config();

const workers = Number(process.env.WORKERS || 2);

if (!Number.isInteger(workers) || workers < 1) {
  throw new Error('WORKERS must be a positive integer.');
}

module.exports = {
  default: {
    paths: ['features/**/*.feature'],
    require: [
      'features/support/**/*.js',
      'features/step_definitions/**/*.js',
    ],
    format: [
      'progress',
      'html:reports/cucumber.html',
      'json:reports/cucumber.json',
    ],
    parallel: workers,
    formatOptions: {
      snippetInterface: 'async-await',
    },
    tags: process.env.RUN_NEGATIVE_TESTS === 'true' ? undefined : 'not @negative',
    retry: 0,
  },
};
