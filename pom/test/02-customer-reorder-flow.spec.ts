import { test } from '@playwright/test';
import { AdminPage } from '../Pages/AdminPage';
import { ReOrderPage } from '../Pages/ReOrderPage';

const CUSTOMER_EMAIL = 'nazmul22@test.com';

test('Customer reorder apparel flow - edit item and approve order', async ({ page }) => {
  const adminPage = new AdminPage(page);
  const reOrderPage = new ReOrderPage(page);

  await test.step('Impersonate customer from admin', async () => {
    await adminPage.impersonateCustomer(CUSTOMER_EMAIL);
  });

  await test.step('Navigate to Re-Order Apparel', async () => {
    await reOrderPage.navigateToReorderApparel();
  });

  await test.step('Create reorder from existing apparel', async () => {
    await reOrderPage.createReorder('Test Re-order');
  });

  await test.step('Edit reorder item details', async () => {
    await reOrderPage.editReorderItem('Nazmul', '22', '4736');
  });

  await test.step('Copy dynamic dispatch date and approve reorder', async () => {
    await reOrderPage.submitReorderWithDynamicDispatchDate();
  });

  await test.step('Finish impersonated customer session', async () => {
    await reOrderPage.finishImpersonatedSession();
  });
});
