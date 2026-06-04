import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class ReOrderPage extends BasePage {
  readonly myAccountLink: Locator;
  readonly teamSalesAccountLink: Locator;
  readonly reorderApparelLink: Locator;
  readonly reorderButton: Locator;
  readonly orderNameField: Locator;
  readonly reorderConfirmButton: Locator;
  readonly editOrderItemLink: Locator;
  readonly quantityField: Locator;
  readonly nameField: Locator;
  readonly numberField: Locator;
  readonly sizeDropdown: Locator;
  readonly addButton: Locator;
  readonly closeButton: Locator;
  readonly dispatchDateField: Locator;
  readonly submitButton: Locator;
  readonly confirmCheckbox: Locator;
  readonly confirmSubmitButton: Locator;
  readonly thankYouMessage: Locator;
  readonly finishImpersonatedSessionLink: Locator;

  constructor(page: Page) {
    super(page);
    this.myAccountLink = page.getByRole('link', { name: 'My account' });
    this.teamSalesAccountLink = page.getByRole('link', { name: 'Team Sales Account' });
    this.reorderApparelLink = page.getByRole('link', { name: 'Re-Order Apparel' });
    this.reorderButton = page.getByRole('button', { name: 'Reorder' });
    this.orderNameField = page.getByRole('textbox', { name: 'Order Name' });
    this.reorderConfirmButton = page.getByRole('button', { name: 'Confirm' });
    this.editOrderItemLink = page.locator('[id^="orderItem_"]').getByRole('link', { name: 'Edit' }).first();
    this.quantityField = page.getByRole('spinbutton').first();
    this.nameField = page.getByRole('textbox', { name: 'Name', exact: true });
    this.numberField = page.getByRole('textbox', { name: 'Number' });
    this.sizeDropdown = page.getByLabel('Size');
    this.addButton = page.locator('#addOrderItemGroupDetailsAddNewBtn');
    this.closeButton = page.getByRole('link', { name: /Close/ });
    this.dispatchDateField = page.locator('#factory-dispatch-date');
    this.submitButton = page.getByRole('button', { name: 'Submit' });
    this.confirmCheckbox = page.getByRole('checkbox', { name: 'I confirm there will be no' });
    this.confirmSubmitButton = page.locator('#confirm-approval-modal-submit');
    this.thankYouMessage = page.getByText('We will be in contact with');
    this.finishImpersonatedSessionLink = page.getByRole('link', { name: 'finish impersonated session' });
  }

  async navigateToReorderApparel(): Promise<void> {
    await this.click(this.myAccountLink);
    await this.waitForLoad();
    await this.click(this.teamSalesAccountLink);
    await this.waitForLoad();
    await this.click(this.reorderApparelLink);
    await this.waitForLoad();
    await expect(this.reorderButton).toBeVisible();
  }

  async createReorder(orderName: string): Promise<void> {
    await this.page.locator('input[type="checkbox"]').first().check();
    await this.click(this.reorderButton);
    await this.fill(this.orderNameField, orderName);
    await expect(this.orderNameField).toHaveValue(orderName);
    await this.click(this.reorderConfirmButton);
    await this.waitForLoad();
    await expect(this.editOrderItemLink).toBeVisible();
  }

  async editReorderItem(name: string, number: string, sizeOption: string, quantity = '3'): Promise<void> {
    await this.click(this.editOrderItemLink);
    await this.waitForLoad();
    await this.quantityField.waitFor({ state: 'visible', timeout: 15000 });
    await this.page.getByRole('spinbutton', { name: /^\d+\s*$/ }).first().click();
    await this.page.getByRole('spinbutton', { name: /Quantity/i }).fill(quantity);
    await this.fill(this.nameField, name);
    await this.fill(this.numberField, number);
    await this.sizeDropdown.selectOption(sizeOption);
    await expect(this.nameField).toHaveValue(name);
    await expect(this.numberField).toHaveValue(number);
    await expect(this.sizeDropdown).toHaveValue(sizeOption);
    await this.click(this.addButton);
    await this.click(this.closeButton.first());
    await this.waitForLoad();
    await expect(this.dispatchDateField).toBeVisible();
  }

  async submitReorderWithDynamicDispatchDate(): Promise<string> {
    const dispatchDate = await this.getVisibleDispatchDateFromOrder();

    await this.fill(this.dispatchDateField, dispatchDate);
    await expect(this.dispatchDateField).toHaveValue(dispatchDate);
    await this.click(this.submitButton);
    await this.confirmCheckbox.check();
    await expect(this.confirmCheckbox).toBeChecked();
    await this.click(this.confirmSubmitButton);
    await this.waitForLoad();
    await expect(this.thankYouMessage).toBeVisible();

    return dispatchDate;
  }

  async finishImpersonatedSession(): Promise<void> {
    await this.navigateTo('/');
    await this.click(this.finishImpersonatedSessionLink);
    await this.waitForLoad();
    await expect(this.finishImpersonatedSessionLink).toBeHidden();
  }

  private async getVisibleDispatchDateFromOrder(): Promise<string> {
    const dispatchDateLocator = this.page
      .locator('b')
      .filter({ hasText: /\d{1,2}\/\d{1,2}\/\d{4}/ })
      .first();

    await dispatchDateLocator.waitFor({ state: 'visible', timeout: 15000 });

    const dispatchDateText = (await dispatchDateLocator.innerText()).trim();
    const dispatchDate = dispatchDateText.match(/\d{1,2}\/\d{1,2}\/\d{4}/)?.[0];

    if (!dispatchDate) {
      throw new Error(`Unable to extract dispatch date from text: "${dispatchDateText}"`);
    }

    return dispatchDate;
  }
}
