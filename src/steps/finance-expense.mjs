import assert from 'node:assert/strict';
import { When, Then } from '@cucumber/cucumber';

function request(world, path, data, method = 'GET') {
  return fetch(new URL(path, world.appUrl), {
    method, headers: { Cookie: world.sessionCookie, 'X-CSRF-TOKEN': world.csrfToken, 'Content-Type': 'application/json' },
    body: data ? JSON.stringify(data) : undefined, redirect: 'manual', signal: AbortSignal.timeout(4000),
  });
}

When('registro uma despesa de energia e removo o vencimento', async function () {
  const session = await request(this, '/api/v1/session');
  assert.equal(session.status, 200);
  const { userId } = await session.json();
  this.expensePath = '/api/v1/houses/' + this.createdHouse.id + '/finance/expenses';
  const created = await request(this, this.expensePath, {
    description: 'Energia', kind: 'VARIABLE', category: 'Moradia', amountMinor: 16820,
    responsibleId: userId, shared: true, dueOn: '2027-01-10',
  }, 'POST');
  assert.equal(created.status, 201);
  const { id } = await created.json();
  const changed = await request(this, this.expensePath + '/' + id, { dueOn: null }, 'PATCH');
  assert.equal(changed.status, 200);
  this.expense = await changed.json();
});

Then('a despesa corrigida aparece na lista geral e sai do mês anterior', async function () {
  assert.equal(this.expense.dueStatus, 'NO_DUE_DATE');
  const all = await request(this, this.expensePath);
  assert.equal(all.status, 200);
  assert.deepEqual(await all.json(), [this.expense]);
  const month = await request(this, this.expensePath + '?month=2027-01');
  assert.equal(month.status, 200);
  assert.deepEqual(await month.json(), []);
});

When('registro o pagamento e desfaço a marcação', async function () {
  const path = this.expensePath + '/' + this.expense.id + '/payment';
  const paid = await request(this, path, { paidOn: '2027-01-05' }, 'PUT');
  assert.equal(paid.status, 200);
  const payment = await paid.json();
  assert.equal(payment.paymentStatus, 'PAID');
  assert.equal(payment.paidOn, '2027-01-05');
  assert.equal(payment.responsibleId, this.expense.responsibleId);
  const undone = await request(this, path, undefined, 'DELETE');
  assert.equal(undone.status, 200);
  this.undoneExpense = await undone.json();
});

Then('a despesa volta a pendente sem data de pagamento', function () {
  assert.deepEqual(this.undoneExpense, this.expense);
});

Then('o resumo do mês apresenta rateio pendente e exclui a despesa sem vencimento', async function () {
  const path = '/api/v1/houses/' + this.createdHouse.id + '/finance/summary?month=2027-01';
  const response = await request(this, path);
  assert.equal(response.status, 200);
  const summary = await response.json();
  assert.equal(summary.expensesMinor, 0);
  assert.equal(summary.allocationStatus, 'PENDING');
  assert.equal(summary.allocationPendingReason, 'MISSING_INCOME');
  assert.equal(summary.allocations.length, 1);
  assert.equal(summary.allocations[0].incomeMinor, null);
  assert.equal(summary.allocations[0].sharedOwedMinor, null);
});

Then('a listagem de despesas não expõe renda', async function () {
  const response = await request(this, this.expensePath);
  assert.equal(response.status, 200);
  const [expense] = await response.json();
  assert.deepEqual(Object.keys(expense).sort(), [
    'id', 'description', 'kind', 'category', 'responsibleId', 'shared', 'amountMinor', 'paymentStatus', 'dueStatus',
  ].sort());
});

When('registro renda em dois meses e corrijo somente o primeiro', async function () {
  const session = await request(this, '/api/v1/session');
  assert.equal(session.status, 200);
  const { userId } = await session.json();
  this.financePath = '/api/v1/houses/' + this.createdHouse.id + '/finance';
  for (const [month, amountMinor] of [['2027-01', 0], ['2027-02', 50000], ['2027-01', 80000]]) {
    const response = await request(this, this.financePath + '/incomes/' + month + '/' + userId, { amountMinor }, 'PUT');
    assert.equal(response.status, 204);
  }
});

Then('os resumos mensais mostram as rendas de cada mês', async function () {
  for (const [month, amount] of [['2027-01', 80000], ['2027-02', 50000]]) {
    const response = await request(this, this.financePath + '/summary?month=' + month);
    assert.equal(response.status, 200);
    const summary = await response.json();
    assert.equal(summary.incomeMinor, amount);
    assert.equal(summary.allocations.length, 1);
    assert.equal(summary.allocations[0].incomeMinor, amount);
  }
});
