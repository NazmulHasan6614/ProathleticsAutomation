import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { expect } from '@playwright/test';

export class CustomerPortalPage extends BasePage {
  readonly myAccountLink: Locator;
  readonly teamSalesAccountLink: Locator;
  readonly firstViewButton: Locator;
  readonly dispatchDateText: Locator;
  readonly dispatchDateField: Locator;
  readonly submitButton: Locator;
  readonly confirmCheckbox: Locator;
  readonly confirmSubmitButton: Locator;
  readonly thankYouMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.myAccountLink = page.getByRole('link', { name: 'My account' });
    this.teamSalesAccountLink = page.getByRole('link', { name: 'Team Sales Account' });
    this.firstViewButton = page.getByRole('link', { name: ' View' }).first();
    this.dispatchDateText = page.locator("body > div:nth-child(11) > div:nth-child(4) > div:nth-child(12) > div:nth-child(1) > div:nth-child(2) > div:nth-child(2) > section:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > p:nth-child(1) > b:nth-child(1)");
    this.dispatchDateField = page.locator('input[type="text"]');
    this.submitButton = page.locator('#approve-custom-order');
    this.confirmCheckbox = page.getByRole('checkbox', { name: 'I confirm there will be no' });
    this.confirmSubmitButton = page.locator('#confirm-approval-modal-submit');
    this.thankYouMessage = page.getByText('We will be in contact with');
  }

  async navigateToTeamSalesAccount(): Promise<void> {
    await this.click(this.myAccountLink);
    await this.waitForLoad();
    await this.click(this.teamSalesAccountLink);
    await this.waitForLoad();
  }

  async viewFirstOrder(): Promise<void> {
    // Wait for page loader to disappear first
    await this.page.locator('.page-loader').waitFor({ state: 'hidden', timeout: 15000 });

    // Click View only from orders with "New Order Approval Required" status
    await this.page.locator('table').filter({ hasText: 'New Order Approval Required' })
      .locator('tr').filter({ hasText: 'New Order Approval Required' })
      .getByRole('link', { name: ' View' })
      .first()
      .click();

    await this.waitForLoad();

    // Verify we're on the approval page, not a regular order details page
    await this.page.getByText('ORDER APPROVAL').waitFor({ state: 'visible', timeout: 10000 });
  }

  async submitOrderWithDispatchDate(): Promise<void> {
    // Read dispatch date from Production Schedule section
    const dispatchDate = await this.page
      .locator('p', { hasText: /^\d{1,2}\/\d{1,2}\/\d{4}$/ })
      .first()
      .innerText();

    await this.page.locator('#factory-dispatch-date').fill(dispatchDate.trim());
    await this.click(this.submitButton);
    await this.waitForLoad();
  }

  async confirmAndSubmit(): Promise<void> {
    await this.confirmCheckbox.check();
    await this.click(this.confirmSubmitButton);
    await this.waitForLoad();
  }

  async assertThankYouMessage(): Promise<void> {
    await expect(this.thankYouMessage).toBeVisible();
  }
}
