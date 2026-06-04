import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import * as path from 'path';

export class CSRDashboardPage extends BasePage {
  readonly csrDashboardLink: Locator;
  readonly customersMenu: Locator;
  readonly emailField: Locator;
  readonly searchButton: Locator;
  readonly newOrderLink: Locator;
  readonly factoryDropdown: Locator;
  readonly orderNameField: Locator;
  readonly productDropdown: Locator;
  readonly productOption: Locator;
  readonly designNameField: Locator;
  readonly chooseFileButton: Locator;
  readonly addOrderItemButton: Locator;
  readonly editButton: Locator;
  readonly increaseQuantityButton: Locator;
  readonly nameField: Locator;
  readonly numberField: Locator;
  readonly sizeDropdown: Locator;
  readonly addButton: Locator;
  readonly closeButton: Locator;
  readonly sendButton: Locator;
  readonly resendButton: Locator;
  readonly successMessage: Locator;
  readonly logoutLink: Locator;

  constructor(page: Page) {
    super(page);
    this.csrDashboardLink = page.getByRole('link', { name: 'CSR Dashboard' });
    this.customersMenu = page.getByRole('link', { name: ' Customers' });
    this.emailField = page.getByRole('textbox', { name: 'Email' });
    this.searchButton = page.getByRole('button', { name: ' Search' });
    this.newOrderLink = page.getByRole('link', { name: 'New Order' });
    this.factoryDropdown = page.getByLabel('Factory');
    this.orderNameField = page.getByRole('textbox', { name: 'Order Name' });
    this.productDropdown = page.getByText('--Select Product--').first();
    this.productOption = page.getByRole('option', { name: '/4 Zip Jacket' });
    this.designNameField = page.getByRole('textbox', { name: 'Plugins.Misc.' });
    this.chooseFileButton = page.getByRole('button', { name: 'Choose File' });
    this.addOrderItemButton = page.getByRole('button', { name: 'Add Order Item' });
    this.editButton =page.locator('[id^="orderItem_"]').getByRole('link', { name: 'Edit' }).first();
    this.increaseQuantityButton = page.getByRole('generic', { name: 'Increase value' });
    this.nameField = this.nameField = page.getByRole('textbox', { name: 'Name', exact: true });
    this.numberField = page.getByRole('textbox', { name: 'Number' });
    this.sizeDropdown = page.getByLabel('Size');
    this.addButton = this.addButton = page.locator('#addOrderItemGroupDetailsAddNewBtn');
    this.closeButton = page.locator('a').filter({ hasText: 'Close' }).first()
    this.sendButton = page.getByRole('button', { name: 'Send' })
    this.resendButton = page.getByRole('button', { name: 'Resend' });
    this.successMessage = page.locator('.toast-container, #toast-container').getByText('Successfully resent');
    this.logoutLink = page.getByRole('link', { name: 'Logout' });
  }

  async navigateToCSRDashboard(): Promise<void> {
    await this.click(this.csrDashboardLink);
    await this.waitForLoad();
  }

  async searchCustomer(email: string): Promise<void> {
    await this.click(this.customersMenu);
    await this.waitForLoad();
    await this.fill(this.emailField, email);
    await this.click(this.searchButton);
    await this.waitForLoad();
  }

  async createNewOrder(
    factoryOption: string,
    orderName: string,
    designName: string,
    filePath: string
  ): Promise<void> {
    await this.click(this.newOrderLink);
    await this.waitForLoad();
    await this.factoryDropdown.selectOption(factoryOption);
    await this.fill(this.orderNameField, orderName);
    await this.click(this.productDropdown);
    await this.click(this.productOption);
    await this.fill(this.designNameField, designName);
    await this.chooseFileButton.setInputFiles(filePath);
    await this.click(this.addOrderItemButton);
    await this.waitForLoad();
  }

 async editOrderItem(name: string, number: string, sizeOption: string): Promise<void> {
  const orderPageUrl = this.page.url();

  await this.click(this.editButton);
  await this.waitForLoad();

  // Click Add Group button
  await this.page.getByRole('button', { name: 'Add Group' }).click();
  await this.waitForLoad();

  // Group Name input appears — click Cancel to dismiss it, Group 1 tab already created
  await this.page.getByRole('button', { name: 'Cancel' }).click();
  await this.waitForLoad();

  // Fill quantity spinbutton — no name, just use the spinbutton directly
  await this.page.getByRole('spinbutton').fill('3');

  // Fill Name and Number
  await this.page.getByRole('textbox', { name: 'Name', exact: true }).fill(name);
  await this.fill(this.numberField, number);
  await this.sizeDropdown.selectOption(sizeOption);
  await this.click(this.addButton);
  await this.waitForLoad();

  // Navigate back to order page
  await this.navigateTo(orderPageUrl);
  await this.waitForLoad();
}
async sendAndResendOrder(): Promise<void> {
  await this.page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button'));
    const sendBtn = buttons.find(b => b.textContent?.trim() === 'Send');
    if (sendBtn) sendBtn.click();
  });

  await this.page.waitForFunction(() => {
    const buttons = Array.from(document.querySelectorAll('button'));
    return buttons.some(b => b.textContent?.trim() === 'Resend');
  }, { timeout: 30000 });

  await this.page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button'));
    const resendBtn = buttons.find(b => b.textContent?.trim() === 'Resend');
    if (resendBtn) resendBtn.click();
  });

  // Give toast time to appear then continue regardless
  await this.page.waitForTimeout(2000);
}
  async logout(): Promise<void> {
    await this.click(this.logoutLink);
    await this.waitForLoad();
  }
}
