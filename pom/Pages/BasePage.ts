import { Page, Locator } from '@playwright/test';

export class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async navigateTo(url: string) {
    await this.page.goto(url); // default 'load' is fast enough
  }

  protected async click(element: Locator): Promise<void> {
    await element.click(); // auto-waits for visibility internally
  }

  protected async fill(element: Locator, value: string): Promise<void> {
    await element.fill(value); // auto-waits for visibility internally
  }
  async waitForLoad() {
  try {
    await this.page.waitForLoadState('domcontentloaded', { timeout: 10000 });
  } catch {
    // page may already be loaded or using SPA navigation — continue
  }
}
async waitForPageLoaderToDisappear(): Promise<void> {
  await this.page.locator('.page-loader, .loader').waitFor({ state: 'hidden', timeout: 30000 }).catch(() => {
    // Some pages do not render a loader; continue when there is nothing to wait for.
  });
}

async  selectDropdownOption(
  page: Page,
  selector: string,
  option: string | { label?: string; value?: string; index?: number }
): Promise<void> {
  const locator = page.locator(selector);
  await locator.waitFor({ state: 'visible' });

  if (typeof option === 'string') {
    // Select by label text
    await locator.selectOption({ label: option });
  } else if (option.value !== undefined) {
    await locator.selectOption({ value: option.value });
  } else if (option.label !== undefined) {
    await locator.selectOption({ label: option.label });
  } else if (option.index !== undefined) {
    await locator.selectOption({ index: option.index });
  }
}
}
