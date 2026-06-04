import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly logInLink: Locator;
  readonly emailField: Locator;
  readonly passwordField: Locator;
  readonly loginButton: Locator;

  constructor(page: Page) {
    super(page);
    this.logInLink = page.getByRole('link', { name: 'Log in' }).first();
    this.emailField = page.getByRole('textbox', { name: 'Email:' });
    this.passwordField = page.getByRole('textbox', { name: 'Password:' });
    this.loginButton = page.getByRole('button', { name: 'Log in' });
  }

  async loginAsAdmin(): Promise<void> {
    await this.navigateTo('/');
    await this.click(this.logInLink);
    await this.fill(this.emailField, process.env.LOGIN_EMAIL!);
    await this.fill(this.passwordField, process.env.LOGIN_PASSWORD!);
    await this.click(this.loginButton);
    await this.waitForLoad();
  }
}
