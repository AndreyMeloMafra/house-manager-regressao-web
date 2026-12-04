import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';

Given('a aplicação House Manager em um ambiente de testes', function () {
  assert.ok(process.env.APP_BASE_URL, 'Defina APP_BASE_URL para a aplicação em um ambiente de testes.');
  this.appUrl = new URL(process.env.APP_BASE_URL);
});

When('consulto a lista de casas sem enviar uma sessão', async function () {
  this.apiResponse = await fetch(new URL('/api/v1/houses', this.appUrl), {
    redirect: 'manual',
    signal: AbortSignal.timeout(3000),
  });
});

Then('a API retorna 401 com um erro de autenticação', async function () {
  assert.equal(this.apiResponse.status, 401);
  assert.match(this.apiResponse.headers.get('content-type') ?? '', /^application\/problem\+json\b/i);
  const problem = await this.apiResponse.json();
  assert.ok(problem.code, 'O erro deve apresentar um código de domínio.');
});

When('envio {string} para {string} sem enviar uma sessão', async function (method, path) {
  this.apiResponse = await fetch(new URL(path, this.appUrl), {
    method,
    redirect: 'manual',
    signal: AbortSignal.timeout(3000),
  });
});