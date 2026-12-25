import { test, expect } from '@playwright/test';
import { assertTestDbSafety } from './helpers/env';
import { loginAs } from './helpers/ui';
import { loginApi, getJson, postJson, SERVER } from './helpers/api';

test.beforeAll(() => {
  assertTestDbSafety();
});

test.describe('Buyer workflow (test DB only)', () => {
  test('buyer can browse products and open product details', async ({ page }) => {
    await page.goto('/products');
    await expect(page.getByRole('heading', { name: /Explore|Products/i }).first()).toBeVisible();
    await page.goto('/products?search=PixelMart%20Test%20Digital%20Product');
    const productLink = page.locator('a[href*="/products/"]').filter({ hasText: 'PixelMart Test Digital Product' }).first();
    await expect(productLink).toBeVisible();
    await productLink.click();
    await expect(page).toHaveURL(/\/products\//);
    await expect(page.getByRole('heading', { name: 'PixelMart Test Digital Product' }).first()).toBeVisible();
  });

  test('buyer cart: add and quantity increase (UI)', async ({ page }) => {
    await page.goto('/products?search=PixelMart%20Test%20Digital%20Product');
    const productLink = page.locator('a[href*="/products/"]').filter({ hasText: 'PixelMart Test Digital Product' }).first();
    await productLink.click();
    await expect(page.getByRole('button', { name: /Add to cart/i }).first()).toBeVisible();
    await page.getByRole('button', { name: /Add to cart/i }).first().click();

    await page.goto('/cart');
    await expect(page.getByText('Shopping cart')).toBeVisible();
    await expect(page.getByText('PixelMart Test Digital Product').first()).toBeVisible();

    const increase = page.getByRole('button', { name: /Increase quantity for PixelMart Test Digital Product/i });
    await expect(increase).toBeVisible();
    await increase.click();
    await expect(page.getByText('PixelMart Test Digital Product').first()).toBeVisible();
  });

  test('buyer cart persists after reload (local storage)', async ({ page }) => {
    await page.goto('/cart');
    // cart may already contain item from previous test in same run; ensure deterministic by adding if missing
    if ((await page.getByText('PixelMart Test Digital Product').count()) === 0) {
      await page.goto('/products?search=PixelMart%20Test%20Digital%20Product');
      const productLink = page.locator('a[href*="/products/"]').filter({ hasText: 'PixelMart Test Digital Product' }).first();
      await productLink.click();
      await page.getByRole('button', { name: /Add to cart/i }).first().click();
      await page.goto('/cart');
    }
    await expect(page.getByText('PixelMart Test Digital Product').first()).toBeVisible();
    await page.reload();
    await expect(page.getByText('PixelMart Test Digital Product').first()).toBeVisible();
  });

  test('buyer can see orders/refunds pages and API order history', async ({ page }) => {
    await loginAs(page, 'buyer', '/dashboard/buyer?tab=orders');
    await expect(page.getByText(/My orders|Order history/i).first()).toBeVisible();
    const buyer = await loginApi('buyer');
    const orders = await getJson<{ data?: { orders?: unknown[] } }>(buyer, '/api/buyer/orders?limit=10');
    expect(orders.status).toBe(200);
    expect(Array.isArray(orders.json?.data?.orders)).toBe(true);
    const refunds = await getJson<{ data?: { refunds?: unknown[] } }>(buyer, '/api/refunds/me?limit=10');
    expect(refunds.status).toBe(200);
    expect(Array.isArray(refunds.json?.data?.refunds)).toBe(true);
  });

  test('checkout requires auth and rejects invalid input', async ({ request }) => {
    const unauth = await request.post(`${SERVER}/api/payments/checkout`, { data: { items: [] } });
    expect(unauth.status()).toBe(401);

    const buyer = await loginApi('buyer');
    const bad = await postJson<{ message?: string }>(buyer, '/api/payments/checkout', { items: [] });
    expect([400, 422]).toContain(bad.status);
  });
});
