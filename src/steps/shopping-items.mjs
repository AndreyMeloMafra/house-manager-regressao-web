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
