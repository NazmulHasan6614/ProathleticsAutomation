import { test } from '@playwright/test';
import { TeamStoreProductionPage } from '../Pages/TeamStoreProductionPage';

const CSR_EMAIL = 'mahfuz.csr@nopstation.com';
const FACTORY_EMAIL = 'alexcalic@yourStore.com';
const SIZE_OPTION_VALUE = '45682';
const TEMPLATE_FILE_URL = 'hasan.nazmul@brainstation-23.com';

test('Team store order can be paid, sent to production, and confirmed by factory', async ({ page }) => {
  const teamStoreProductionPage = new TeamStoreProductionPage(page);
  let teamStoreOrderNumber = '';
  let productionOrderId = '';

  await test.step('Place team store order from public site', async () => {
    teamStoreOrderNumber = await teamStoreProductionPage.placeTeamStoreOrder(SIZE_OPTION_VALUE);
  });

  await test.step('Mark team store order as paid in admin', async () => {
    await teamStoreProductionPage.markTeamStoreOrderAsPaid(teamStoreOrderNumber);
  });

  await test.step('Impersonate CSR user', async () => {
    await teamStoreProductionPage.impersonateCsr(CSR_EMAIL);
  });

  await test.step('Create production order from team store order', async () => {
    productionOrderId = await teamStoreProductionPage.createProductionFromTeamStoreOrder(teamStoreOrderNumber);
  });

  await test.step('Add template file URL and submit for production', async () => {
    await teamStoreProductionPage.addTemplateAndSubmitForProduction(TEMPLATE_FILE_URL);
  });

  await test.step('Impersonate factory user', async () => {
    await teamStoreProductionPage.logoutAndImpersonateFactory(FACTORY_EMAIL);
  });

  await test.step('Confirm production order from factory dashboard', async () => {
    await teamStoreProductionPage.confirmFactoryOrder(productionOrderId);
  });

  await test.step('Finish impersonated factory session', async () => {
    await teamStoreProductionPage.finishImpersonatedSession();
  });
});
