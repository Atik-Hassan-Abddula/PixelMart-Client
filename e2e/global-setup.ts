import { assertTestDbSafety, readSeedFile } from './helpers/env';

async function globalSetup() {
  assertTestDbSafety();
  const seed = readSeedFile();
  if (seed.database !== 'pixelmart_test') {
    throw new Error('Refusing E2E: seed file is not for pixelmart_test.');
  }
  // Do not print credentials or secrets.
  console.log(`[e2e] safety ok: isolated test DB seed marker present (${seed.marker}), accounts=${seed.accounts.length}`);
}

export default globalSetup;
