import { test } from '@playwright/test';
import { assertTestDbSafety, readServerEnv } from './helpers/env';

test.beforeAll(() => {
  assertTestDbSafety();
});

test.describe('Stripe checkout + webhook (test mode only)', () => {
  test('controlled checkout + signed webhook processing + idempotency', async () => {
    const env = readServerEnv();
    const hasStripe = (env.STRIPE_SECRET_KEY || '').startsWith('sk_test_');
    const hasWebhookSecret = (env.STRIPE_WEBHOOK_SECRET || '').startsWith('whsec_');
    // Safe orchestration requires controlled webhook delivery with signature verification intact.
    // Stripe CLI forwarding is not wired into this Playwright suite and must not be guessed.
    test.skip(
      !(hasStripe && hasWebhookSecret) || true,
      'BLOCKED: safe Stripe webhook orchestration (CLI forwarding / controlled signed delivery harness in suite) not fully configured. Real money/refunds not used; signature verification must remain intact.'
    );
  });
});
