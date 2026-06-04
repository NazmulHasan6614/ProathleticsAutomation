import { test, expect } from '@playwright/test';
import { AdminPage } from '../Pages/AdminPage';
import { CSRDashboardPage } from '../Pages/CSRDashboardPage';
import { CustomerPortalPage } from '../Pages/CustomerPortalPage';
import * as path from 'path';

const CUSTOMER_EMAIL = 'nazmul22@test.com';
const FILE_PATH = path.resolve('C:/Users/BS01390/Downloads/attachment_145683683.png');

test('CSR order flow - create order and customer approval', async ({ page }) => {
  const adminPage = new AdminPage(page);
  const csrDashboard = new CSRDashboardPage(page);
  const customerPortal = new CustomerPortalPage(page);

  // ── Step 1: Navigate to Admin ──────────────────────────
  await test.step('Navigate to admin panel', async () => {
    await adminPage.navigateToAdmin();
  });

  // ── Step 2: Impersonate CSR ────────────────────────────
  await test.step('Filter CSR user and impersonate', async () => {
    await adminPage.filterAndImpersonateCSR();
  });

  // ── Step 3: CSR Dashboard - Search Customer ────────────
  await test.step('Navigate to CSR Dashboard and search customer', async () => {
    await csrDashboard.navigateToCSRDashboard();
    await csrDashboard.searchCustomer(CUSTOMER_EMAIL);
  });

  // ── Step 4: Create New Order ───────────────────────────
  await test.step('Create new order with product and design', async () => {
    await csrDashboard.createNewOrder(
      '4',            // factory option value
      'demo order',   // order name
      'Test',         // design name
      FILE_PATH       // local file path
    );
  });

  // ── Step 5: Edit Order Item ────────────────────────────
  await test.step('Edit order item - set quantity, name, number and size', async () => {
    await csrDashboard.editOrderItem(
      'Nazmul',   // name
      '10',       // number
      '2427'      // size option value
    );
  });

  // ── Step 6: Send and Resend ────────────────────────────
  await test.step('Send order and resend for customer approval', async () => {
    await csrDashboard.sendAndResendOrder();
  });

 /// ── Step 7: Assert Success ─────────────────────────────
 /* await test.step('Assert success message is visible', async () => {
    await expect(csrDashboard.successMessage).toBeVisible();
  });
*/
  // ── Step 8: Logout from CSR ───────────────────────────
  await test.step('Logout from CSR', async () => {
    await csrDashboard.logout();
  });

  // ── Step 9: Back to Admin - Impersonate Customer ───────
  await test.step('Back to customer list and impersonate customer', async () => {
    await adminPage.backToCustomerListAndImpersonateCustomer(CUSTOMER_EMAIL);
  });

  // ── Step 10: Customer Portal - View Order ──────────────
  await test.step('Navigate to Team Sales Account and view first order', async () => {
    await customerPortal.navigateToTeamSalesAccount();
    await customerPortal.viewFirstOrder();
  });

  // ── Step 11: Submit Dispatch Date ─────────────────────
  await test.step('Copy dispatch date and submit order', async () => {
    await customerPortal.submitOrderWithDispatchDate();
  });

  // ── Step 12: Confirm and Submit ───────────────────────
  await test.step('Confirm approval and submit', async () => {
    await customerPortal.confirmAndSubmit();
  });

 /* // ── Step 13: Assert Thank You Message ─────────────────
  await test.step('Assert thank you message is visible', async () => {
    await customerPortal.assertThankYouMessage();
  });
  */
});
