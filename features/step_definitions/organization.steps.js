const { Given, When, Then } = require('@cucumber/cucumber');
const LoginPage = require('../../src/pages/LoginPage');
const OrganizationPage = require('../../src/pages/OrganizationPage');
const { getLoginData } = require('../../src/utils/testData');

Given('I am signed in to the application', async function () {
  this.loginPage = new LoginPage(this.page, this.config);
  await this.loginPage.open();
  await this.loginPage.signIn(getLoginData('valid'));
  this.page = this.loginPage.page;
  await this.loginPage.assertAuthenticated();
  this.organizationPage = new OrganizationPage(this.page);
});

When('I open Organization from Masters', async function () {
  this.logger.info('Opening Organization from Masters');
  await this.organizationPage.openOrganization();
});

Then('the Organization page should be displayed', async function () {
  await this.organizationPage.assertOrganizationDisplayed();
});

When('I log out', async function () {
  this.logger.info('Logging out');
  await this.organizationPage.logout();
});

Then('I should be returned to the login page', async function () {
  await this.loginPage.assertLoginPageDisplayed();
});
