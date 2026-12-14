class LoginPage {
  constructor(page, config) {
    this.page = page;
    this.config = config;
  }

  get ssoFrame() {
    return this.page.frameLocator('iframe');
  }

  async open() {
    await this.page.goto(this.config.appUrl, { waitUntil: 'domcontentloaded' });
  }

  async openSsoDialog() {
    const signOn = this.page.getByRole('button', {
      name: 'Customer / User Sign On',
      exact: true,
    });
    await signOn.waitFor({ state: 'visible' });
    await signOn.click();
    await this.ssoFrame.getByRole('textbox', { name: 'Username' }).waitFor({
      state: 'visible',
    });
  }

  async fillCredentials({ username, password }) {
    await this.ssoFrame.getByRole('textbox', { name: 'Username' }).fill(username);
    await this.ssoFrame.getByRole('textbox', { name: 'Password' }).fill(password);
  }

  async submitCredentials(credentials) {
    await this.openSsoDialog();
    await this.fillCredentials(credentials);
    await this.ssoFrame
      .getByRole('button', { name: 'Continue to Sign On', exact: true })
      .click();
  }

  async signIn(credentials) {
    await this.submitCredentials(credentials);
    await this.clickFollowUpSignOn();
  }

  async clickFollowUpSignOn() {
    const popupPromise = this.page
      .waitForEvent('popup', { timeout: this.config.defaultTimeoutMs })
      .then((page) => ({ page, openedPopup: true }))
      .catch(() => null);

    const currentPagePromise = this.findSignOnButton(this.page).then((button) => ({
      page: this.page,
      button,
      openedPopup: false,
    }));

    const target = await Promise.race([popupPromise, currentPagePromise]);
    if (!target) {
      throw new Error(
        'Neither a follow-up Sign-On button nor a new sign-on window appeared after submitting credentials.',
      );
    }
    const button = target.button || (await this.findSignOnButton(target.page));
    await button.click();
    this.page = target.page;
  }

  async findSignOnButton(page) {
    const buttonLocators = [
      page.getByRole('button', { name: /^Sign-On$/i }),
      ...page.frames()
        .filter((frame) => frame !== page.mainFrame())
        .map((frame) => frame.getByRole('button', { name: /^Sign-On$/i })),
    ];

    try {
      return await Promise.any(
        buttonLocators.map((locator) =>
          locator.waitFor({
            state: 'visible',
            timeout: this.config.defaultTimeoutMs,
          }).then(() => locator),
        ),
      );
    } catch (error) {
      throw new Error(
        'The follow-up Sign-On button did not appear after submitting credentials. ' +
          'Confirm the application flow and accessible button name.',
        { cause: error },
      );
    }
  }

  async assertAuthenticated() {
    await this.page.getByText('Masters', { exact: true }).waitFor({
      state: 'visible',
      timeout: this.config.defaultTimeoutMs,
    });
  }

  async assertLoginRejected(expectedErrorPattern) {
    if (!expectedErrorPattern) {
      throw new Error('Expected login error pattern is missing from TestData/Login.json.');
    }

    const expectedError = new RegExp(expectedErrorPattern, 'i');
    const scopes = [this.page, ...this.page.frames().filter((frame) => frame !== this.page.mainFrame())];
    const errors = scopes.map((scope) => scope.getByText(expectedError));

    try {
      await Promise.any(
        errors.map((locator) =>
          locator.waitFor({
            state: 'visible',
            timeout: this.config.defaultTimeoutMs,
          }),
        ),
      );
    } catch (error) {
      throw new Error(
        'No visible authentication error appeared for invalid login data.',
        { cause: error },
      );
    }

    const masters = this.page.getByText('Masters', { exact: true });
    if (await masters.isVisible()) {
      throw new Error('Invalid login data unexpectedly reached the authenticated application.');
    }
  }

  async assertLoginPageDisplayed() {
    await this.page.getByRole('button', {
      name: 'Customer / User Sign On',
      exact: true,
    }).waitFor({ state: 'visible', timeout: this.config.defaultTimeoutMs });
  }
}

module.exports = LoginPage;
