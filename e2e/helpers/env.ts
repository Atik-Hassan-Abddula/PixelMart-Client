import fs from 'node:fs';
import path from 'node:path';

export type SeedAccount = { email: string; password: string };
export type SeedFile = { marker: string; database: string; accounts: SeedAccount[] };

export function projectRoot(): string {
  return path.resolve(__dirname, '../../..');
}

export function readSeedFile(): SeedFile {
  const p = path.join(projectRoot(), 'server', '.pixelmart-test-seed.local.json');
  if (!fs.existsSync(p)) {
    throw new Error(`Missing test seed credentials file: ${p}. Run server seed:test first (test DB only).`);
  }
  const json = JSON.parse(fs.readFileSync(p, 'utf8')) as SeedFile;
  if (json.database !== 'pixelmart_test') {
    throw new Error('Seed file is not for pixelmart_test. Refusing to run E2E.');
  }
  return json;
}

export function getAccount(role: 'admin' | 'buyer' | 'seller'): SeedAccount {
  const seed = readSeedFile();
  const email = `test.${role}@pixelmart-test.local`;
  const acc = seed.accounts.find((a) => a.email === email);
  if (!acc) throw new Error(`Missing seeded ${role} account in seed file.`);
  return acc;
}

export function readServerEnv(): Record<string, string> {
  const p = path.join(projectRoot(), 'server', '.env');
  const text = fs.readFileSync(p, 'utf8');
  const out: Record<string, string> = {};
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf('=');
    if (idx < 0) continue;
    const key = line.slice(0, idx).trim();
    const value = line.slice(idx + 1).trim().replace(/^"|"$/g, '');
    out[key] = value;
  }
  return out;
}

export function assertTestDbSafety(): void {
  const env = readServerEnv();
  const mode = (env.PIXELMART_DB_MODE || 'normal').trim().toLowerCase();
  const testUri = (env.MONGODB_URI_TEST || '').trim();
  if (mode !== 'test') {
    // Playwright config forces PIXELMART_DB_MODE=test for the spawned server, but we still refuse if test URI is missing/unsafe.
  }
  if (!testUri) throw new Error('MONGODB_URI_TEST is missing; refusing E2E.');
  if (!/\/pixelmart_test(\?|$)/.test(testUri)) {
    throw new Error('MONGODB_URI_TEST does not point to pixelmart_test; refusing E2E.');
  }
  if (/\/pixelmart(\?|$)/.test(testUri) && !/\/pixelmart_test(\?|$)/.test(testUri)) {
    throw new Error('MONGODB_URI_TEST appears to point to production pixelmart DB; refusing E2E.');
  }
}
