import assert from 'node:assert/strict';
import { When, Then } from '@cucumber/cucumber';

function request(world, path, options = {}) {
  return fetch(new URL(path, world.appUrl), {
    ...options,
    headers: { Cookie: world.sessionCookie, ...options.headers },
    redirect: 'manual',
    signal: AbortSignal.timeout(4000),
  });
}

When('cadastro uma tarefa eventual e outra recorrente atribuída a mim', async function () {
  const session = await request(this, '/api/v1/session');
  assert.equal(session.status, 200);
  const { userId } = await session.json();
  this.taskPath = '/api/v1/houses/' + this.createdHouse.id + '/tasks';
  this.createdTasks = [];
  for (const data of [
    { title: 'Organizar a despensa' },
    { title: 'Limpar o fogão', repeatEveryDays: 7, assigneeIds: [userId] },
  ]) {
    const response = await request(this, this.taskPath, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': this.csrfToken },
      body: JSON.stringify(data),
    });
    assert.equal(response.status, 201);
    this.createdTasks.push(await response.json());
  }
});

Then('cada tarefa aparece na visão de tarefas correspondente', async function () {
  const [eventual, recurring] = this.createdTasks;
  for (const [scope, expected] of [
    ['UNASSIGNED', [eventual]],
    ['MINE', [recurring]],
    ['HOUSE_PENDING', this.createdTasks],
  ]) {
    const response = await request(this, this.taskPath + '?scope=' + scope);
    assert.equal(response.status, 200);
    const actual = await response.json();
    assert.equal(actual.length, expected.length);
    for (const task of expected) assert.deepEqual(actual.find(item => item.id === task.id), task);
  }
});

Then('a nova casa não exibe tarefas da casa anterior', async function () {
  const path = '/api/v1/houses/' + this.createdHouse.id + '/tasks';
  for (const scope of ['MINE', 'UNASSIGNED', 'HOUSE_PENDING']) {
    const response = await request(this, path + '?scope=' + scope);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), []);
  }
  const previousHousePath = this.taskPath.replace(/\/tasks$/, '');
  const removed = await request(this, previousHousePath, {
    method: 'DELETE',
    headers: { 'X-CSRF-TOKEN': this.csrfToken },
  });
  assert.equal(removed.status, 204);
});

When('concluo a tarefa recorrente na data de realização', async function () {
  const task = this.createdTasks.find(item => item.repeatEveryDays);
  this.completionPath = this.taskPath + '/' + task.id + '/completions';
  const response = await request(this, this.completionPath, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': this.csrfToken,
      'Idempotency-Key': 'primeira-conclusao', 'If-Match': '"1"' },
    body: JSON.stringify({ completedOn: '2027-01-05' }),
  });
  assert.equal(response.status, 201);
  this.completion = await response.json();
});

Then('a próxima realização fica sete dias depois', function () {
  assert.equal(this.completion.completedOn, '2027-01-05');
  assert.equal(this.completion.nextDueOn, '2027-01-12');
});

When('desfaço a conclusão da tarefa recorrente', async function () {
  const response = await request(this, this.completionPath + '/' + this.completion.id + '/reopen', {
    method: 'POST', headers: { 'X-CSRF-TOKEN': this.csrfToken },
  });
  assert.equal(response.status, 200);
  this.reopenedTask = await response.json();
});

Then('a tarefa recupera a previsão anterior', function () {
  const original = this.createdTasks.find(item => item.repeatEveryDays);
  assert.equal(this.reopenedTask.id, original.id);
  assert.equal(this.reopenedTask.nextDueOn, original.nextDueOn);
  assert.equal(this.reopenedTask.status, 'OPEN');
  assert.equal(this.reopenedTask.lastCompletionId, undefined);
});

When('corrijo a tarefa recorrente e retiro a atribuição', async function () {
  const initial = this.createdTasks.find(item => item.repeatEveryDays);
  const response = await request(this, this.taskPath + '/' + initial.id, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': this.csrfToken, 'If-Match': '"1"' },
    body: JSON.stringify({ title: 'Limpar a cozinha', assigneeIds: [] }),
  });
  assert.equal(response.status, 200);
  this.updatedTask = await response.json();
  assert.equal(this.updatedTask.id, initial.id);
});

Then('a mesma tarefa aparece na lista sem responsável com o título corrigido', async function () {
  const response = await request(this, this.taskPath + '?scope=UNASSIGNED');
  assert.equal(response.status, 200);
  const results = (await response.json()).filter(item => item.id === this.updatedTask.id);
  assert.equal(results.length, 1);
  assert.equal(results[0].title, 'Limpar a cozinha');
  assert.deepEqual(results[0].assigneeIds, []);
});

When('concluo a tarefa eventual e excluo sua versão atual', async function () {
  const item = this.createdTasks.find(task => !task.repeatEveryDays);
  const path = this.taskPath + '/' + item.id;
  const response = await request(this, path + '/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': this.csrfToken,
      'Idempotency-Key': 'excluir-concluida', 'If-Match': '"1"' },
    body: JSON.stringify({ completedOn: '2027-01-05' }),
  });
  assert.equal(response.status, 201);
  const removed = await request(this, path, {
    method: 'DELETE', headers: { 'X-CSRF-TOKEN': this.csrfToken, 'If-Match': '"2"' },
  });
  assert.equal(removed.status, 204);
});

Then('somente a tarefa recorrente permanece na lista', async function () {
  const response = await request(this, this.taskPath + '?status=ALL');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), this.createdTasks.filter(task => task.repeatEveryDays));
});

When('concluo somente a tarefa eventual', async function () {
  this.eventualTask = this.createdTasks.find(task => !task.repeatEveryDays);
  this.eventualPath = this.taskPath + '/' + this.eventualTask.id + '/completions';
  const response = await request(this, this.eventualPath, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': this.csrfToken,
      'Idempotency-Key': 'separacao-por-status', 'If-Match': '"1"' },
    body: JSON.stringify({ completedOn: '2027-01-05' }),
  });
  assert.equal(response.status, 201);
  this.eventualCompletion = await response.json();
});

async function checkTaskStatuses(world, open, done) {
  for (const [status, ids] of [['OPEN', open], ['COMPLETED', done]]) {
    const response = await request(world, world.taskPath + '?status=' + status);
    assert.equal(response.status, 200);
    assert.deepEqual((await response.json()).map(task => task.id).sort(), ids.sort());
  }
}

Then('a eventual consta entre as concluídas e a recorrente entre as abertas', async function () {
  await checkTaskStatuses(this, this.createdTasks.filter(task => task.repeatEveryDays).map(task => task.id),
    [this.eventualTask.id]);
});

When('reabro a tarefa eventual', async function () {
  const response = await request(this, this.eventualPath + '/' + this.eventualCompletion.id + '/reopen', {
    method: 'POST', headers: { 'X-CSRF-TOKEN': this.csrfToken },
  });
  assert.equal(response.status, 200);
});

Then('as duas tarefas voltam a constar somente entre as abertas', async function () {
  await checkTaskStatuses(this, this.createdTasks.map(task => task.id), []);
});
