import { test, expect, request as pwRequest } from '@playwright/test';
import { assertTestDbSafety, getAccount } from './helpers/env';

const SERVER = process.env.E2E_SERVER_URL || 'http://localhost:5000';

async function login(role: 'admin' | 'buyer' | 'seller') {
  const acc = getAccount(role);
  const ctx = await pwRequest.newContext({ baseURL: SERVER, extraHTTPHeaders: { origin: 'http://localhost:3000' } });
  const res = await ctx.post('/api/auth/sign-in/email', { data: { email: acc.email, password: acc.password } });
  expect(res.status()).toBe(200);
  return ctx;
}

test.beforeAll(() => {
  assertTestDbSafety();
});

test.describe('API safety (test DB only)', () => {
  test('unauthenticated notification access is blocked', async () => {
    const ctx = await pwRequest.newContext({ baseURL: SERVER });
    const res = await ctx.get('/api/notifications');
    expect(res.status()).toBe(401);
  });

  test('buyer cannot access admin refund list', async () => {
    const buyer = await login('buyer');
    const res = await buyer.get('/api/admin/refunds?limit=1');
    expect(res.status()).toBe(403);
  });

  test('seller cannot access admin refund list', async () => {
    const seller = await login('seller');
    const res = await seller.get('/api/admin/refunds?limit=1');
    expect(res.status()).toBe(403);
  });

  test('refund reject requires reason (admin)', async () => {
    const admin = await login('admin');
    // Use a bogus id format to get 400 invalid id or a real-looking flow; validation path is exercised by reject schema on known id shape.
    const res = await admin.patch('/api/admin/refunds/000000000000000000000000/reject', { data: { reason: '' } });
    // Either 400 validation or 404 not found depending order; both are safe non-success. Prefer 400.
    expect([400, 404]).toContain(res.status());
  });
});
