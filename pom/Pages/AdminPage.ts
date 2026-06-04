import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class AdminPage extends BasePage {
  readonly administrationLink: Locator;
  readonly customersMenu: Locator;
  readonly customersSubMenu: Locator;
  readonly deleteRoleButton: Locator;
  readonly roleListBox: Locator;
  readonly csrUserOption: Locator;
  readonly searchButton: Locator;
  readonly firstImpersonateButton: Locator;
  readonly emailField: Locator;
  readonly impersonateButton: Locator;
  readonly backToCustomerListLink: Locator;

  constructor(page: Page) {
    super(page);
    this.administrationLink = page.getByRole('link', { name: 'Administration' });
    this.customersMenu = page.locator("//p[normalize-space()='Customers']//i[@class='right fas fa-angle-left']");
    this.customersSubMenu = page.locator("//a[@href='/Admin/Customer/List']//p[contains(text(),'Customers')]");
    this.deleteRoleButton = page.getByLabel('delete');
    this.roleListBox = page.getByRole('listbox').first();
    this.csrUserOption = page.getByRole('option', { name: 'CSR User' });
    this.searchButton = page.getByRole('button', { name: /Search/ });
    this.firstImpersonateButton = page.getByRole('button', { name: 'Impersonate' }).first();
    this.emailField = page.getByRole('textbox', { name: 'Email' });
    this.impersonateButton = page.getByRole('button', { name: 'Impersonate' });
    this.backToCustomerListLink = page.getByRole('link', { name: 'back to customer list' });
  }

  async navigateToAdmin(): Promise<void> {
     await this.navigateTo('/');
    await this.waitForLoad();
    await this.click(this.administrationLink);
    await this.waitForLoad();
  }

 async filterAndImpersonateCSR(): Promise<void> {
  await this.navigateTo('/Admin/Customer/List');
  await this.waitForLoad();

  // Search directly by CSR email — no need to touch role filter
  await this.fill(this.emailField, 'mahfuz.csr@nopstation.com');
  await this.click(this.searchButton);
  await this.waitForLoad();

  // Impersonate first result
  await this.click(this.firstImpersonateButton);
  await this.waitForLoad();
}

  async backToCustomerListAndImpersonateCustomer(email: string): Promise<void> {
    await this.click(this.backToCustomerListLink);
    await this.waitForLoad();
    await this.fill(this.emailField, email);
    await this.click(this.searchButton);
    await this.waitForLoad();
    await this.click(this.impersonateButton);
    await this.waitForLoad();
  }

  async impersonateCustomer(email: string): Promise<void> {
    await this.navigateTo('/');
    await this.waitForLoad();

    if (await this.isCustomerSessionVisible()) {
      await this.assertCustomerSessionVisible();
      return;
    }

    await this.navigateTo('/Admin/Customer/List');
    await this.waitForLoad();

    if (await this.isCustomerSessionVisible()) {
      await this.assertCustomerSessionVisible();
      return;
    }

    await this.searchButton.waitFor({ state: 'visible', timeout: 15000 });
    await this.fill(this.emailField, email);
    await this.click(this.searchButton);
    await this.waitForLoad();
    await this.click(this.firstImpersonateButton);
    await this.waitForLoad();
    await this.assertCustomerSessionVisible();
  }

  async assertCustomerSessionVisible(): Promise<void> {
    await this.page
      .locator('body')
      .filter({ hasText: /Impersonated as|You are already logged in as/i })
      .waitFor({ state: 'visible', timeout: 15000 });
  }

  private async isCustomerSessionVisible(): Promise<boolean> {
    const impersonatedSession = await this.page
      .getByRole('link', { name: /finish impersonated session/i })
      .isVisible()
      .catch(() => false);

    const customerLoginSession = await this.page
      .getByText(/You are already logged in as/i)
      .isVisible()
      .catch(() => false);

    return impersonatedSession || customerLoginSession;
  }
}
