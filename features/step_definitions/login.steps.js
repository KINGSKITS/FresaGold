const { Given, When, Then } = require('@cucumber/cucumber');
const LoginPage = require('../../src/pages/LoginPage');
const { getLoginData } = require('../../src/utils/testData');

Given('I am on the Fresa Gold login page', async function () {
  this.loginPage = new LoginPage(this.page, this.config);
  await this.loginPage.open();
});

When('I sign in using the valid login data', async function () {
  const credentials = getLoginData('valid');
  this.loginPage = this.loginPage || new LoginPage(this.page, this.config);
  this.logger.info('Submitting valid login data');
  await this.loginPage.signIn(credentials);
  this.page = this.loginPage.page;
});

Then('I should see the authenticated application', async function () {
  await this.loginPage.assertAuthenticated();
});

When('I attempt to sign in using {string}', async function (caseName) {
  const credentials = getLoginData(`negative.${caseName}`);
  const { expectedErrorPattern, ...loginCredentials } = credentials;
  this.loginPage = this.loginPage || new LoginPage(this.page, this.config);
  this.logger.info('Submitting negative login case', { case: caseName });
  this.expectedLoginError = expectedErrorPattern;
  await this.loginPage.submitCredentials(loginCredentials);
});

Then('the login should be rejected with an error', async function () {
  await this.loginPage.assertLoginRejected(this.expectedLoginError);
});
