import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { Given, Then, When } from '@cucumber/cucumber';
import pg from 'pg';

Given('o PostgreSQL do ambiente de regressão', function () {
  this.databaseUrl = process.env.DATABASE_URL ??
    'postgres://house_manager_test:local-regression-only@127.0.0.1:55432/house_manager_test';
});

When('consulto o marcador da imagem de testes', async function () {
  const client = new pg.Client({ connectionString: this.databaseUrl, connectionTimeoutMillis: 3000, query_timeout: 3000 });
  try {
    await client.connect();
    const result = await client.query(
      'SELECT enabled FROM regression_fixture.environment_probe WHERE name = $1',
      ['synthetic-test-environment'],
    );
    this.fixture = result.rows[0];
  } finally {
    await client.end();
  }
});

Then('encontro o marcador sintético habilitado', function () {
  assert.equal(this.fixture?.enabled, true);
});

Given('o WireMock do ambiente de regressão', { timeout: 25000 }, async function () {
  this.mockUrl = new URL(process.env.MOCK_BASE_URL ?? 'http://127.0.0.1:18080');
  const readiness = new URL('/__admin/mappings', this.mockUrl);
  for (let attempt = 0; attempt < 12; attempt++) {
    try {
      const response = await fetch(readiness, { signal: AbortSignal.timeout(800) });
      if (response.ok) return;
    } catch {
      // O serviço pode ainda estar iniciando.
    }
    await delay(500);
  }
  throw new Error('WireMock indisponível em ' + readiness);
});

When('consulto o fixture de endereço {string}', async function (fixture) {
  const response = await fetch(new URL('/fixtures/address/' + encodeURIComponent(fixture), this.mockUrl), {
    signal: AbortSignal.timeout(3000),
  });
  this.mockStatus = response.status;
  this.mockBody = await response.json();
});

Then('o mock responde com status {int} e o campo {string} igual a {string}', function (status, field, value) {
  assert.equal(this.mockStatus, status);
  assert.equal(this.mockBody[field], value);
});
