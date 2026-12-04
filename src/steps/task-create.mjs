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
