import { test, expect } from '@playwright/test';
import { loginAs, openNotifications } from './helpers/ui';
import { assertTestDbSafety } from './helpers/env';

test.beforeAll(() => {
  assertTestDbSafety();
});

test.describe('Phase 1 E2E smoke (test DB only)', () => {
  test('buyer can login and open notifications', async ({ page }) => {
    await loginAs(page, 'buyer', '/dashboard/buyer?tab=overview');
    await expect(page).toHaveURL(/\/dashboard\/buyer/);
    const panel = await openNotifications(page);
    await expect(panel.getByText('Notifications', { exact: true })).toBeVisible();
  });

  test('seller can login and view seller dashboard', async ({ page }) => {
    await loginAs(page, 'seller', '/dashboard/seller?tab=overview');
    await expect(page).toHaveURL(/\/dashboard\/seller/);
    await expect(page.getByText(/Seller/i).first()).toBeVisible();
  });

  test('admin can login and view admin refunds tab', async ({ page }) => {
    await loginAs(page, 'admin', '/dashboard/admin?tab=refunds');
    await expect(page).toHaveURL(/\/dashboard\/admin/);
    await expect(page.getByText('Refund Requests', { exact: true }).first()).toBeVisible();
    await expect(page.getByText('Stripe refunds are not sent automatically')).toBeVisible();
  });
});
