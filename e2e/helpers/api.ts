import { request as pwRequest, expect, type APIRequestContext } from '@playwright/test';
import { getAccount } from './env';

export const SERVER = process.env.E2E_SERVER_URL || 'http://localhost:5000';
export const CLIENT_ORIGIN = process.env.E2E_BASE_URL || 'http://localhost:3000';

export async function loginApi(role: 'admin' | 'buyer' | 'seller'): Promise<APIRequestContext> {
  const acc = getAccount(role);
  const ctx = await pwRequest.newContext({ baseURL: SERVER, extraHTTPHeaders: { origin: CLIENT_ORIGIN } });
  const res = await ctx.post('/api/auth/sign-in/email', { data: { email: acc.email, password: acc.password } });
  expect(res.status(), `login(${role})`).toBe(200);
  return ctx;
}

export async function getJson<T = unknown>(ctx: APIRequestContext, path: string): Promise<{ status: number; json: T | null }> {
  const res = await ctx.get(path);
  let json: T | null = null;
  try { json = (await res.json()) as T; } catch { json = null; }
  return { status: res.status(), json };
}

export async function postJson<T = unknown>(ctx: APIRequestContext, path: string, data: unknown): Promise<{ status: number; json: T | null }> {
  const res = await ctx.post(path, { data });
  let json: T | null = null;
  try { json = (await res.json()) as T; } catch { json = null; }
  return { status: res.status(), json };
}
