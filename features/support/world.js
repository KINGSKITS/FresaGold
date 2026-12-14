const { setWorldConstructor, World } = require('@cucumber/cucumber');
const config = require('../../config/environments');
const ApiClient = require('../../src/utils/ApiClient');

class AutomationWorld extends World {
  constructor(options) {
    super(options);
    this.config = config;
    this.browser = undefined;
    this.context = undefined;
    this.page = undefined;
    this.apiClient = undefined;
    this.logger = undefined;
    this.artifactId = undefined;
  }

  async getApiClient() {
    if (!this.apiClient) {
      this.apiClient = await ApiClient.create(this.config.apiBaseUrl);
    }
    return this.apiClient;
  }
}

setWorldConstructor(AutomationWorld);
