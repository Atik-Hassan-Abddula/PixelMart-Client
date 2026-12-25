import { expect, type Page } from '@playwright/test';
import { getAccount } from './env';

export async function loginAs(page: Page, role: 'admin' | 'buyer' | 'seller', next = '/') {
  const acc = getAccount(role);
  await page.goto(`/login?next=${encodeURIComponent(next)}`);
  await page.getByLabel('Email address').fill(acc.email);
  await page.getByLabel('Password', { exact: true }).fill(acc.password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.waitForURL((url) => !url.pathname.includes('/login'), { timeout: 30_000 });
  await expect(page).not.toHaveURL(/\/login/);
}

export async function openNotifications(page: Page) {
  const trigger = page.getByRole('button', { name: /Notifications/i }).first();
  await trigger.click();
  const panel = page.getByRole('dialog', { name: 'Notifications' });
  await expect(panel).toBeVisible();
  return panel;
}
