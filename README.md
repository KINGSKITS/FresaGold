# Fresa Gold UI and API Automation

JavaScript automation framework using Playwright and Cucumber.js. The project keeps Gherkin, step definitions, page objects, configuration, utilities, and page-wise JSON data separate.

## Architecture

```text
features/                 Gherkin UI scenarios
features/step_definitions Cucumber bindings that call page objects
features/support/         Cucumber World and worker/scenario hooks
src/pages/                UI Page Objects
src/utils/                JSON data loader, structured logger, API client
TestData/                 Page-wise JSON fixtures (no real secrets)
config/                   DEV/QA/UAT runtime configuration
scripts/                  Report setup
reports/                  HTML/JSON reports and failure artifacts (gitignored)
.github/workflows/        GitHub Actions CI
```

Each Cucumber worker launches one browser. Every scenario gets a fresh context and page; this isolates cookies/storage while allowing Cucumber worker parallelism. The API client wraps Playwright `APIRequestContext` and is created/disposed per scenario when needed. Page objects own UI interactions; steps remain thin.

Scenario hooks start tracing and video recording, emit timestamped JSON logs, and on failure save and attach a screenshot, trace ZIP, and video. Cucumber's HTML report includes the scenario result and attached debugging artifacts; JSON output is also written for downstream reporting.

## Setup

Requires Node.js 22+. Copy `.env.example` to `.env` and set credentials locally; never commit `.env` or credentials.

```sh
npm ci
npx playwright install chromium
npm test
```

Environment variables:

| Variable | Purpose |
| --- | --- |
| `APP_ENV` | `DEV`, `QA`, or `UAT`; defaults to `DEV` |
| `APP_URL` | Optional URL override; QA/UAT require an override or corresponding `QA_APP_URL` / `UAT_APP_URL` |
| `API_BASE_URL` | Optional API origin; defaults to `APP_URL` |
| `USERNAME`, `PASSWORD` | Authorized non-production test account credentials |
| `BROWSER` | `chromium`, `firefox`, or `webkit` |
| `WORKERS` | Positive integer for parallel scenarios |
| `HEADLESS` | `true` or `false` |

The DEV default uses the supplied login route without its `session` query parameter. If the application requires a fresh session value, provide a current entry URL with `APP_URL`; do not commit session identifiers.

## Running and reporting

```sh
npm test                 # default scenarios (negative login tests are opt-in)
npm run test:unit         # framework utility tests only
npm run test:smoke        # smoke-tagged scenarios
npm run test:ui           # UI scenarios
APP_ENV=QA WORKERS=4 npm test
BROWSER=firefox HEADLESS=false npm test
```

Reports are generated at `reports/cucumber.html` and `reports/cucumber.json`. Failure screenshots, traces, videos, and per-scenario JSONL logs are saved under `reports/`. Successful-run videos and traces are discarded. Logs redact credential-like fields; tests should never log credential values.

Invalid-credential scenarios are tagged `@negative` and excluded by default to avoid accidental repeated login attempts or account lockout. Enable them only for a dedicated non-production account cleared for these attempts:

```sh
RUN_NEGATIVE_TESTS=true npm test
```

The GitHub Actions manual run has a matching opt-in. Push and pull-request runs keep negative login tests disabled.

## Test data and secrets

`TestData/Login.json` contains the positive fixture as environment-variable references and synthetic negative data. `TestData/Organization.json` contains navigation labels. Add page-specific fixtures in `TestData/`; reference secrets with `{{env:VARIABLE_NAME}}`. Positive and mixed-validity negative scenarios require `USERNAME` and `PASSWORD`. Use a dedicated, non-production account cleared for repeated invalid sign-in attempts; never use production credentials or run negative cases against production.

GitHub Actions runs on push, pull request, and manual dispatch. Configure repository/environment variables `DEV_APP_URL`, `QA_APP_URL`, `UAT_APP_URL` (as applicable), and `API_BASE_URL`; configure secrets `FRESA_USERNAME` and `FRESA_PASSWORD`. The workflow exposes environment, browser, and worker inputs on manual runs and retains reports/artifacts for 14 days.

## Application flow assumptions to validate

The initial DEV page and the embedded SSO dialog were inspected. The current page object uses the observed accessible labels for that dialog. The follow-up Sign-On transition, success indicator, authentication error presentation, Organization navigation, logout destination, and API routes/authentication could not be verified without an authorized test account and API details. The current steps use the requested labels and report explicit failures if the expected accessible elements are absent. Confirm these selectors and the invalid-attempt policy before enabling the suite against a shared environment.

The framework includes reusable API request support but does not invent API scenarios or endpoints. Add API features and step definitions when approved service endpoints and authentication details are available.
