import { test, expect } from '@playwright/test';
import { assertTestDbSafety } from './helpers/env';
import { loginAs, openNotifications } from './helpers/ui';
import { loginApi, getJson } from './helpers/api';

test.beforeAll(() => {
  assertTestDbSafety();
});

test.describe('Seller/Admin workflows (test DB only)', () => {
  test('seller dashboard and key tabs load', async ({ page }) => {
    await loginAs(page, 'seller', '/dashboard/seller?tab=overview');
    await expect(page).toHaveURL(/\/dashboard\/seller/);
    await page.goto('/dashboard/seller?tab=products');
    await expect(page.getByText(/Products|My products/i).first()).toBeVisible();
    await page.goto('/dashboard/seller?tab=orders');
    await expect(page.getByText(/Orders|Customer orders/i).first()).toBeVisible();
    await page.goto('/dashboard/seller?tab=verification');
    await expect(page.getByText(/Verification/i).first()).toBeVisible();
  });

  test('admin dashboard key moderation pages load', async ({ page }) => {
    await loginAs(page, 'admin', '/dashboard/admin?tab=overview');
    await expect(page).toHaveURL(/\/dashboard\/admin/);
    for (const tab of ['users', 'products', 'orders', 'payments', 'refunds', 'reviews', 'verifications']) {
      await page.goto(`/dashboard/admin?tab=${tab}`);
      await expect(page).toHaveURL(new RegExp(`tab=${tab}`));
    }
    const panel = await openNotifications(page);
    await expect(panel.getByText(/Notifications/i).first()).toBeVisible();
  });

  test('admin and seller APIs expose expected management endpoints (test DB)', async () => {
    const admin = await loginApi('admin');
    const users = await getJson<{ data?: { users?: unknown[] } }>(admin, '/api/users?limit=5');
    expect(users.status).toBe(200);
    const products = await getJson<{ data?: { products?: unknown[] } }>(admin, '/api/admin/products?limit=5');
    expect(products.status).toBe(200);
    const refunds = await getJson<{ data?: { refunds?: unknown[] } }>(admin, '/api/admin/refunds?limit=5');
    expect(refunds.status).toBe(200);

    const seller = await loginApi('seller');
    const ownProducts = await getJson<{ data?: { products?: unknown[] } }>(seller, '/api/seller/products?limit=5');
    expect(ownProducts.status).toBe(200);
    const sellerOrders = await getJson<{ data?: { orders?: unknown[]; items?: unknown[] } }>(seller, '/api/seller/orders?limit=5');
    expect(sellerOrders.status).toBe(200);
  });
});
