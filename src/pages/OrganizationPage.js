const organizationData = require('../../TestData/Organization.json');

class OrganizationPage {
  constructor(page) {
    this.page = page;
    this.labels = organizationData.navigation;
  }

  async openOrganization() {
    await this.page.getByText(this.labels.masters, { exact: true }).click();
    await this.page.getByText(this.labels.organization, { exact: true }).click();
  }

  async assertOrganizationDisplayed() {
    await this.page.getByText(this.labels.organization, { exact: true }).waitFor({
      state: 'visible',
    });
  }

  async logout() {
    await this.page.getByText(this.labels.logout, { exact: true }).click();
  }
}

module.exports = OrganizationPage;
