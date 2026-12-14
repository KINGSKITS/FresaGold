const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { After, AfterAll, Before, BeforeAll, Status } = require('@cucumber/cucumber');
const { chromium, firefox, webkit } = require('playwright');
const config = require('../../config/environments');
const { createLogger } = require('../../src/utils/logger');

const browserTypes = { chromium, firefox, webkit };
const reportRoot = path.resolve('reports');
let workerBrowser;

BeforeAll(async function () {
  const browserType = browserTypes[config.browserName];
  workerBrowser = await browserType.launch({
    headless: config.headless,
  });
});

Before(async function (scenario) {
  const scenarioName = scenario.pickle.name;
  this.artifactId = `${Date.now()}-${randomUUID()}`;
  this.logger = createLogger(scenarioName);
  this.browser = workerBrowser;
  this.context = await this.browser.newContext({
    recordVideo: {
      dir: path.join(reportRoot, 'temporary-videos', this.artifactId),
    },
  });
  this.page = await this.context.newPage();
  this.page.setDefaultTimeout(this.config.defaultTimeoutMs);
  await this.context.tracing.start({ screenshots: true, snapshots: true, sources: true });
  this.logger.info('Scenario started', { browser: this.config.browserName });
});

After(async function (scenario) {
  if (!this.context) {
    return;
  }

  const failed = scenario.result?.status === Status.FAILED;
  const scenarioSlug = scenario.pickle.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);

  if (failed && this.page && !this.page.isClosed()) {
    this.logger.error('Scenario failed', {
      error: scenario.result?.message || 'Failure details unavailable',
    });
    const screenshot = await this.page.screenshot({ fullPage: true });
    const screenshotPath = path.join(reportRoot, 'screenshots', `${this.artifactId}-${scenarioSlug}.png`);
    await fs.mkdir(path.dirname(screenshotPath), { recursive: true });
    await fs.writeFile(screenshotPath, screenshot);
    await this.attach(screenshot, 'image/png');
  } else {
    this.logger.info(`Scenario finished with status ${scenario.result?.status || 'unknown'}`);
  }

  const tracePath = failed
    ? path.join(reportRoot, 'traces', `${this.artifactId}-${scenarioSlug}.zip`)
    : undefined;
  if (tracePath) {
    await fs.mkdir(path.dirname(tracePath), { recursive: true });
  }
  await this.context.tracing.stop(tracePath ? { path: tracePath } : undefined);

  const videos = this.context.pages()
    .map((page) => page.video())
    .filter(Boolean);
  await this.context.close();

  if (failed && tracePath) {
    await this.attach(await fs.readFile(tracePath), 'application/zip');
    for (const [index, video] of videos.entries()) {
      const videoPath = await video.path();
      const savedVideoPath = path.join(
        reportRoot,
        'videos',
        `${this.artifactId}-${scenarioSlug}-page-${index + 1}.webm`,
      );
      await fs.mkdir(path.dirname(savedVideoPath), { recursive: true });
      await fs.copyFile(videoPath, savedVideoPath);
      await this.attach(await fs.readFile(savedVideoPath), 'video/webm');
    }
  }

  const logText = this.logger.entries.map((entry) => JSON.stringify(entry)).join('\n');
  const logPath = path.join(reportRoot, 'logs', `${this.artifactId}-${scenarioSlug}.jsonl`);
  await fs.mkdir(path.dirname(logPath), { recursive: true });
  await fs.writeFile(logPath, `${logText}\n`, 'utf8');
  await this.attach(logText, 'text/plain');
  await fs.rm(path.join(reportRoot, 'temporary-videos', this.artifactId), {
    recursive: true,
    force: true,
  });

  if (this.apiClient) {
    await this.apiClient.dispose();
  }
});

AfterAll(async function () {
  await workerBrowser?.close();
});

