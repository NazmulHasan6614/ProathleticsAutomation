import { test as setup } from '@playwright/test';
import { LoginPage } from '../../Pages/LoginPage';
import * as fs from 'fs';

setup('Admin login and save session', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.loginAsAdmin();

  fs.mkdirSync('.auth', { recursive: true });
  await page.context().storageState({ path: '.auth/admin.json' });
});
