import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { Given, When, Then } from '@cucumber/cucumber';

function sessionRequest(world, path, options = {}) {
  return fetch(new URL(path, world.appUrl), {
    ...options,
    headers: { Cookie: world.sessionCookie, ...options.headers },
    redirect: 'manual',
    signal: AbortSignal.timeout(4000),
  });
}

Given('uma sessão autenticada da aplicação em um ambiente de testes', async function () {
  assert.ok(process.env.APP_BASE_URL, 'Defina APP_BASE_URL para uma instância de testes.');
  assert.ok(process.env.APP_TEST_SESSION_COOKIE, 'Defina APP_TEST_SESSION_COOKIE para uma conta fictícia.');
  this.appUrl = new URL(process.env.APP_BASE_URL);
  this.sessionCookie = process.env.APP_TEST_SESSION_COOKIE;
  const response = await sessionRequest(this, '/api/v1/session');
  assert.equal(response.status, 200);
  const session = await response.json();
  this.csrfToken = session.csrfToken;
  assert.ok(this.csrfToken);
});

When('cadastro uma casa com nome e somente logradouro', async function () {
  this.houseInput = { name: 'Casa de teste ' + randomUUID(), street: 'Rua da Amostra' };
  this.houseResponse = await sessionRequest(this, '/api/v1/houses', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': this.csrfToken },
    body: JSON.stringify(this.houseInput),
  });
});

Then('o cadastro retorna a versão inicial da casa', async function () {
  assert.equal(this.houseResponse.status, 201);
  assert.equal(this.houseResponse.headers.get('etag'), '"1"');
  this.createdHouse = await this.houseResponse.json();
  assert.equal(this.createdHouse.name, this.houseInput.name);
  assert.equal(this.createdHouse.street, this.houseInput.street);
  assert.equal(this.createdHouse.version, 1);
});

Then('a casa cadastrada aparece na minha lista', async function () {
  const response = await sessionRequest(this, '/api/v1/houses');
  assert.equal(response.status, 200);
  const houses = await response.json();
  assert.ok(houses.some(house => house.id === this.createdHouse.id && house.name === this.createdHouse.name));
});
