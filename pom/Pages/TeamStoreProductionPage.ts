import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class TeamStoreProductionPage extends BasePage {
  readonly activeStoresLink: Locator;
  readonly addToCartButton: Locator;
  readonly goToCartButton: Locator;
  readonly checkoutButton: Locator;
  readonly continueButton: Locator;
  readonly submitOrderButton: Locator;
  readonly administrationLink: Locator;
  readonly directOrderField: Locator;
  readonly goButton: Locator;
  readonly markAsPaidButton: Locator;
  readonly yesButton: Locator;
  readonly customerEmailField: Locator;
  readonly searchButton: Locator;
  readonly impersonateButton: Locator;
  readonly csrDashboardLink: Locator;
  readonly factoryDashboardLink: Locator;
  readonly templateFileUrlField: Locator;
  readonly finishImpersonatedSessionLink: Locator;

  constructor(page: Page) {
    super(page);
    this.activeStoresLink = page.getByRole('link', { name: 'Active Stores' });
    this.addToCartButton = page.getByRole('button', { name: 'Add to cart' });
    this.goToCartButton = page.getByRole('button', { name: 'Go to cart' });
    this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
    this.continueButton = page.getByRole('button', { name: 'Continue' });
    this.submitOrderButton = page.getByRole('button', { name: 'Submit Order' });
    this.administrationLink = page.getByRole('link', { name: 'Administration' });
    this.directOrderField = page.getByRole('textbox', { name: 'Go directly to order #' });
    this.goButton = page.getByRole('button', { name: 'Go' });
    this.markAsPaidButton = page.getByRole('button', { name: 'Mark as paid' });
    this.yesButton = page.getByRole('button', { name: 'Yes' });
    this.customerEmailField = page.getByRole('textbox', { name: 'Email' });
    this.searchButton = page.getByRole('button', { name: /Search/ });
    this.impersonateButton = page.getByRole('button', { name: 'Impersonate' }).first();
    this.csrDashboardLink = page.getByRole('link', { name: 'CSR Dashboard' });
    this.factoryDashboardLink = page.getByRole('link', { name: 'Factory Dashboard' });
    this.templateFileUrlField = page.getByRole('textbox', { name: 'Template File Url' });
    this.finishImpersonatedSessionLink = page.getByRole('link', { name: 'finish impersonated session' });
  }

  async placeTeamStoreOrder(sizeOptionValue: string): Promise<string> {
    await this.navigateTo('/');
    await this.waitForLoad();
    await this.page.getByRole('link', { name: 'Team Stores' }).hover();
    await this.click(this.activeStoresLink);
    await expect(this.page).toHaveURL(/active|team-store|TeamStore|team/i);

    await this.page.getByRole('link', { name: /https:\/\/test\.proathletics\.com/i }).first().click();
    await this.waitForLoad();
    await this.page.getByRole('link', { name: /Picture of/i }).first().click();
    await this.waitForLoad();

    const productName = (await this.page.locator('h1').first().innerText()).trim();
    await this.page.locator('select[id^="product_attribute_"]').first().selectOption(sizeOptionValue);
    await this.click(this.addToCartButton);
    await this.click(this.goToCartButton);
    await expect(this.page.getByRole('row').filter({ hasText: productName })).toBeVisible();

    await this.page.getByText('I agree with the terms of').click();
    await this.click(this.checkoutButton);
    await this.clickContinueAndWait();
    await this.clickContinueAndWait();
    await this.click(this.submitOrderButton);
    await this.waitForLoad();

    const orderNumberText = await this.page.getByText(/Order number:/i).innerText();
    const orderNumber = orderNumberText.match(/\d+/)?.[0];

    if (!orderNumber) {
      throw new Error(`Unable to extract order number from text: "${orderNumberText}"`);
    }

    await expect(this.page.getByText(new RegExp(`Order number:\\s*${orderNumber}`, 'i'))).toBeVisible();
    await this.click(this.continueButton);
    await this.waitForLoad();

    return orderNumber;
  }

  async markTeamStoreOrderAsPaid(orderNumber: string): Promise<void> {
    await this.click(this.administrationLink);
    await this.waitForLoad();
    await this.page.getByRole('link', { name: /Sales/ }).click();
    await this.page.getByRole('link', { name: /Team Store Orders/ }).click();
    await this.fill(this.directOrderField, orderNumber);
    await this.click(this.goButton);
    await expect(this.page.getByText(orderNumber).first()).toBeVisible();
    await this.click(this.markAsPaidButton);
    await this.click(this.yesButton);
    await expect(this.markAsPaidButton).toBeHidden({ timeout: 15000 });
  }

  async impersonateCsr(csrEmail: string): Promise<void> {
    await this.openCustomerList();
    await this.fill(this.customerEmailField, csrEmail);
    await this.click(this.searchButton);
    await this.click(this.impersonateButton);
    await expect(this.page.getByText(/Impersonated as/i)).toBeVisible();
  }

  async createProductionFromTeamStoreOrder(orderNumber: string): Promise<string> {
    await this.click(this.csrDashboardLink);
    await this.page.getByRole('link', { name: /Manage Team Stores/ }).click();
    await this.page.getByRole('link', { name: /Team Stores\s+New/ }).click();
    await this.page.getByRole('link', { name: /Edit/ }).first().click();
    await this.waitForLoad();

    const orderRow = this.page.getByRole('row').filter({ hasText: orderNumber }).first();
    await orderRow.locator('input[name="teamstorenopordercheckbox"]').check();
    await this.page.getByRole('button', { name: /Create Production\(Selected\)/ }).click();
    await this.click(this.yesButton);
    await this.waitForLoad();

    const productionOrderLink = this.page
      .locator('a[href*="/Admin/CustomOrder/CustomOrderDetails/"]')
      .first();

    await productionOrderLink.scrollIntoViewIfNeeded();
    await expect(productionOrderLink).toBeVisible();

    const productionOrderHref = await productionOrderLink.getAttribute('href');
    const productionOrderId = productionOrderHref?.match(/CustomOrderDetails\/(\d+)/)?.[1]
      ?? (await productionOrderLink.innerText()).trim();

    if (!productionOrderId) {
      throw new Error(`Unable to extract production order id from href: "${productionOrderHref}"`);
    }

    await expect(productionOrderLink).toBeVisible();

    if (!productionOrderHref) {
      throw new Error('Production order link does not have an href.');
    }

    await this.navigateToProductionOrder(productionOrderHref, productionOrderId);
    await expect(this.templateFileUrlField).toBeVisible();

    return productionOrderId;
  }

  async addTemplateAndSubmitForProduction(templateFileUrl: string): Promise<void> {
    await this.fill(this.templateFileUrlField, templateFileUrl);
    await expect(this.templateFileUrlField).toHaveValue(templateFileUrl);
    await this.page.getByRole('button', { name: 'Add' }).click();
    await this.page.getByRole('button', { name: 'Submit for Production' }).click();
    await expect(this.page.getByText(/submitted|production/i).first()).toBeVisible({ timeout: 15000 });
  }

  async logoutAndImpersonateFactory(factoryEmail: string): Promise<void> {
    await this.page.getByRole('link', { name: 'Logout' }).click();
    await this.page.getByRole('link', { name: 'back to customer list' }).click();
    await this.page.getByLabel('delete').click().catch(() => undefined);
    await this.fill(this.customerEmailField, factoryEmail);
    await this.click(this.searchButton);
    await this.click(this.impersonateButton);
    await expect(this.page.getByText(/Impersonated as/i)).toBeVisible();
  }

  async confirmFactoryOrder(productionOrderId: string): Promise<void> {
    await this.click(this.factoryDashboardLink);
    await this.page.getByRole('textbox', { name: 'Search' }).fill(productionOrderId);
    await this.page.locator('#search-factory-orders').click();
    await this.page.locator(`[id="${productionOrderId}"]`).check();
    await this.page.getByRole('button', { name: /Confirm Selected/ }).click();
    await expect(this.page.locator(`[id="${productionOrderId}"]`)).toBeHidden({ timeout: 15000 });
  }

  async finishImpersonatedSession(): Promise<void> {
    await this.navigateTo('/');
    await this.click(this.finishImpersonatedSessionLink);
    await this.waitForLoad();
    await expect(this.finishImpersonatedSessionLink).toBeHidden();
  }

  private async openCustomerList(): Promise<void> {
    await this.page.getByRole('link', { name: /Customers/ }).first().click();
    await this.page.getByRole('link', { name: /^.*Customers$/ }).last().click();
    await expect(this.customerEmailField).toBeVisible();
  }

  private async clickContinueAndWait(): Promise<void> {
    await expect(this.continueButton.first()).toBeVisible({ timeout: 15000 });
    await this.continueButton.first().click();
    await this.waitForLoad();
    await this.page.waitForTimeout(500);
  }

  private async navigateToProductionOrder(productionOrderHref: string, productionOrderId: string): Promise<void> {
    const productionOrderUrl = new URL(productionOrderHref, this.page.url()).toString();
    const productionOrderUrlPattern = new RegExp(`/Admin/CustomOrder/CustomOrderDetails/${productionOrderId}`);

    try {
      await this.page.goto(productionOrderUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);

      if (!message.includes('net::ERR_ABORTED')) {
        throw error;
      }

      await this.page.waitForURL(productionOrderUrlPattern, { timeout: 10000 }).catch(() => undefined);

      if (!productionOrderUrlPattern.test(this.page.url())) {
        await this.page.goto(productionOrderUrl, { waitUntil: 'commit', timeout: 30000 }).catch((retryError) => {
          const retryMessage = retryError instanceof Error ? retryError.message : String(retryError);

          if (!retryMessage.includes('net::ERR_ABORTED')) {
            throw retryError;
          }
        });

        await this.page.waitForURL(productionOrderUrlPattern, { timeout: 30000 });
      }
    }

    await this.waitForLoad();
  }
}
