import { test, expect } from '@playwright/test';
import { assertTestDbSafety } from './helpers/env';
import { loginAs, openNotifications } from './helpers/ui';

const viewports = [
  { name: '320x800', width: 320, height: 800 },
  { name: '375x812', width: 375, height: 812 },
  { name: '390x844', width: 390, height: 844 },
  { name: '768x1024', width: 768, height: 1024 },
  { name: '1024x768', width: 1024, height: 768 },
  { name: '1440x900', width: 1440, height: 900 },
] as const;

test.beforeAll(() => {
  assertTestDbSafety();
});

test.describe('Responsive smoke (test DB only)', () => {
  for (const vp of viewports) {
    test(`admin refunds page has no horizontal overflow @${vp.name}`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const page = await context.newPage();
      await loginAs(page, 'admin', '/dashboard/admin?tab=refunds');
      await page.goto('/dashboard/admin?tab=refunds');
      await expect(page.getByText('Refund Requests').first()).toBeVisible();
      const overflow = await page.evaluate(() => {
        const el = document.documentElement;
        return { sw: el.scrollWidth, cw: el.clientWidth, diff: el.scrollWidth - el.clientWidth };
      });
      expect(overflow.diff).toBeLessThanOrEqual(2);

      // open notification panel and ensure it stays in viewport
      const panel = await openNotifications(page);
      const box = await panel.boundingBox();
      expect(box).not.toBeNull();
      if (box) {
        expect(box.x).toBeGreaterThanOrEqual(-2);
        expect(box.y).toBeGreaterThanOrEqual(-2);
        expect(box.x + box.width).toBeLessThanOrEqual(vp.width + 2);
        expect(box.y + box.height).toBeLessThanOrEqual(vp.height + 2);
      }
      await context.close();
    });
  }
});
