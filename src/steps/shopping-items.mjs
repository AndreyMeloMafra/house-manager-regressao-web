import assert from 'node:assert/strict';
import { When, Then } from '@cucumber/cucumber';

function shoppingRequest(world, query = '', options = {}) {
  const url = new URL('/api/v1/houses/' + world.createdHouse.id + '/shopping-items' + query, world.appUrl);
  return fetch(url, {
    ...options,
    headers: { Cookie: world.sessionCookie, ...options.headers },
    redirect: 'manual',
    signal: AbortSignal.timeout(4000),
  });
}

When('adiciono uma compra esporádica e uma recorrente com prazo de {int} dias', async function (days) {
  this.shoppingItems = [];
  for (const payload of [
    { name: 'Arroz' },
    { name: 'Tomate', recurring: true, replenishmentDays: days },
  ]) {
    const response = await shoppingRequest(this, '', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': this.csrfToken },
      body: JSON.stringify(payload),
    });
    assert.equal(response.status, 201);
    const item = await response.json();
    assert.equal(item.name, payload.name);
    assert.equal(item.recurring, payload.recurring ?? false);
    assert.equal(item.replenishmentDays, payload.replenishmentDays);
    this.shoppingItems.push(item);
  }
});

Then('ambas aparecem em A comprar na casa ativa', async function () {
  const response = await shoppingRequest(this, '?status=TO_BUY');
  assert.equal(response.status, 200);
  const items = await response.json();
  for (const created of this.shoppingItems) {
    const item = items.find(entry => entry.id === created.id);
    assert.equal(item?.status, 'TO_BUY');
    assert.deepEqual(item, created);
  }
});

Then('o filtro de recorrentes mostra apenas o item com prazo', async function () {
  const response = await shoppingRequest(this, '?status=TO_BUY&recurring=true');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), this.shoppingItems.filter(item => item.recurring));
});

Then('a lista de comprados da casa está vazia', async function () {
  const response = await shoppingRequest(this, '?status=PURCHASED');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), []);
});

async function editRecurring(world, current, change) {
  const response = await shoppingRequest(world, '/' + current.id, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-TOKEN': world.csrfToken,
      'If-Match': '"' + current.version + '"',
    },
    body: JSON.stringify(change),
  });
  assert.equal(response.status, 200);
  return response.json();
}

When('edito e confirmo a compra recorrente', async function () {
  const item = this.shoppingItems.find(entry => entry.recurring);
  this.recurringPurchase = await editRecurring(this, item, { name: 'Tomate maduro', status: 'PURCHASED' });
});

Then('a compra aparece em Comprados com previsão de reposição', async function () {
  const response = await shoppingRequest(this, '?status=PURCHASED');
  assert.equal(response.status, 200);
  const [item] = await response.json();
  assert.deepEqual(item, this.recurringPurchase);
  assert.equal(item.name, 'Tomate maduro');
  assert.equal(Date.parse(item.replenishesAt) - Date.parse(item.lastPurchasedAt), 7 * 86400000);
});

When('devolvo a compra recorrente à lista', async function () {
  this.recurringPurchase = await editRecurring(this, this.recurringPurchase, { status: 'TO_BUY' });
});

Then('a compra volta a A comprar sem prazo ativo', async function () {
  const response = await shoppingRequest(this, '?status=TO_BUY&recurring=true');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), [this.recurringPurchase]);
  assert.equal(this.recurringPurchase.replenishesAt, undefined);
});

function removeRecurring(world, item) {
  return shoppingRequest(world, '/' + item.id, {
    method: 'DELETE',
    headers: { 'X-CSRF-TOKEN': world.csrfToken, 'If-Match': '"' + item.version + '"' },
  });
}

Then('a remoção com a versão anterior é recusada', async function () {
  const oldItem = this.shoppingItems.find(item => item.recurring);
  assert.equal((await removeRecurring(this, oldItem)).status, 412);
});

When('removo a compra com a versão atual', async function () {
  assert.equal((await removeRecurring(this, this.recurringPurchase)).status, 204);
});

Then('a compra removida não aparece na lista permanente', async function () {
  const response = await shoppingRequest(this);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), this.shoppingItems.filter(item => !item.recurring));
  assert.equal((await shoppingRequest(this, '/' + this.recurringPurchase.id)).status, 404);
});
