import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { Given, Then } from '@cucumber/cucumber';

const house = '/houses/{houseId}';

Given('o contrato OpenAPI do House Manager', async function () {
  const path = process.env.OPENAPI_PATH ?? resolve('../../../documentacao/docs/tecnica/api/openapi.json');
  this.contract = JSON.parse(await readFile(path, 'utf8'));
  assert.match(this.contract.openapi, /^3\.1\./);
});

Then('o contrato contém as operações críticas de sessão, casas, moradores, compras e tarefas', function () {
  const operations = [
    ['/session', 'get'],
    ['/houses', 'get'],
    ['/houses', 'post'],
    [house + '/invitations', 'post'],
    ['/invitations/{invitationId}/accept', 'post'],
    [house + '/members/{userId}', 'delete'],
    [house + '/shopping-items', 'get'],
    [house + '/shopping-items/{itemId}', 'patch'],
    [house + '/tasks/{taskId}/completions', 'post'],
  ];
  for (const [path, method] of operations) {
    assert.ok(this.contract.paths[path]?.[method], method + ' ' + path);
  }
});

Then('as escritas documentam proteção CSRF', function () {
  for (const [path, methods] of Object.entries(this.contract.paths)) {
    for (const [method, operation] of Object.entries(methods)) {
      if (['post', 'put', 'patch', 'delete'].includes(method)) {
        assert.ok(hasHeader(operation, 'X-CSRF-TOKEN'), method + ' ' + path);
      }
    }
  }
});

Then('os esquemas referenciados estão definidos', function () {
  const references = JSON.stringify(this.contract).matchAll(/"#\/components\/schemas\/([^"]+)"/g);
  for (const [, name] of references) {
    assert.ok(Object.hasOwn(this.contract.components.schemas, name), name);
  }
});

Then('a edição de casa e de item exige If-Match', function () {
  for (const path of [house, house + '/shopping-items/{itemId}']) {
    const operation = this.contract.paths[path].patch;
    assert.ok(hasHeader(operation, 'If-Match'), path);
    assert.ok(operation.responses['412'], path);
  }
});

Then('a conclusão de tarefa exige uma chave de idempotência', function () {
  assert.ok(hasHeader(this.contract.paths[house + '/tasks/{taskId}/completions'].post, 'Idempotency-Key'));
});

function hasHeader(operation, name) {
  return operation.parameters?.some((entry) =>
    entry.in === 'header' && entry.name.toLowerCase() === name.toLowerCase() && entry.required
  );
}

Then('o contrato exige prazo positivo no cadastro recorrente', function () {
  const { ItemInput } = this.contract.components.schemas;
  assert.equal(ItemInput.properties.replenishmentDays.minimum, 1);
  assert.ok(ItemInput.allOf.some((condition) =>
    condition.if?.properties?.recurring?.const === true &&
    condition.then?.required?.includes('replenishmentDays')
  ));
});

Then('a consulta permite filtrar o tipo e retorna a previsão de reposição', function () {
  const list = this.contract.paths[house + '/shopping-items'].get;
  const { Item } = this.contract.components.schemas;
  assert.ok(list.parameters.some((parameter) =>
    parameter.in === 'query' && parameter.name === 'recurring'
  ));
  assert.equal(Item.properties.replenishesAt.format, 'date-time');
  assert.equal(Item.properties.replenishesAt.readOnly, true);
});

Then('o contrato exige apenas o nome no cadastro da casa', function () {
  const { House, HouseInput } = this.contract.components.schemas;
  assert.deepEqual(HouseInput.required, ['name']);
  assert.deepEqual(House.required, ['id', 'name', 'version']);
});

Then('o contrato permite remover campos opcionais de endereço', function () {
  const { HousePatch } = this.contract.components.schemas;
  for (const field of ['street', 'number', 'complement']) {
    assert.ok(HousePatch.properties[field].type.includes('null'), field);
    assert.ok(!HousePatch.required?.includes(field), field);
  }
});

Then('o contrato inclui convite por e-mail, reenvio, recusa e saída da casa', function () {
  const { paths, components } = this.contract;
  assert.equal(components.schemas.InviteInput.properties.recipientEmail.format, 'email');
  assert.ok(components.schemas.Invite.required.includes('expiresAt'));
  for (const [method, path] of [
    ['post', house + '/invitations/{invitationId}/resend'],
    ['post', '/invitations/{invitationId}/decline'],
    ['delete', house + '/members/me'],
  ]) {
    assert.ok(paths[path]?.[method], method + ' ' + path);
  }
});

Then('a compra esporádica exige apenas nome e a remoção usa confirmação de versão', function () {
  const { paths, components } = this.contract;
  assert.deepEqual(components.schemas.ItemInput.required, ['name']);
  const remove = paths[house + '/shopping-items/{itemId}'].delete;
  assert.ok(hasHeader(remove, 'If-Match'));
  assert.ok(hasHeader(remove, 'X-CSRF-TOKEN'));
  assert.ok(remove.responses['412']);
  assert.ok(remove.responses['204']);
  assert.equal(remove.responses['204'].content, undefined);
});

Then('o contrato oferece as três visões de tarefas e identifica os responsáveis por ID', function () {
  const { paths, components } = this.contract;
  const filter = paths[house + '/tasks'].get.parameters.find((parameter) => parameter.name === 'scope');
  assert.deepEqual(filter.schema.enum, ['MINE', 'UNASSIGNED', 'HOUSE_PENDING']);
  assert.equal(filter.schema.default, 'HOUSE_PENDING');
  assert.match(filter.description, /atribuídas a outros moradores/);
  assert.equal(components.schemas.TaskInput.properties.assigneeIds.items.format, 'uuid');
});

Then('documenta autoria da conclusão e reabertura da última realização', function () {
  const { paths, components } = this.contract;
  assert.ok(components.schemas.Completion.required.includes('completedBy'));
  assert.ok(paths[house + '/tasks/{taskId}/completions/{completionId}/reopen'].post);
});

Then('o contrato permite consultar despesas individuais dos demais moradores da casa', function () {
  const { paths, components } = this.contract;
  const read = paths[house + '/finance/expenses'].get;
  assert.deepEqual(read['x-allowed-house-roles'], ['CREATOR_RESIDENT', 'RESIDENT']);
  assert.match(read.description, /individuais de qualquer responsável daquela casa/);
  assert.ok(read.responses['403']);
  assert.ok(components.schemas.Expense.properties.responsibleId);
  assert.ok(!components.schemas.Expense.properties.incomeMinor);
});

Then('o resumo expõe a renda de referência de cada morador para os moradores da mesma casa', function () {
  const { paths, components } = this.contract;
  const summary = paths[house + '/finance/summary'].get;
  const allocation = components.schemas.Allocation;
  assert.deepEqual(summary['x-allowed-house-roles'], ['CREATOR_RESIDENT', 'RESIDENT']);
  assert.match(summary.description, /vínculo ativo/);
  assert.ok(allocation.required.includes('incomeMinor'));
  assert.deepEqual(allocation.properties.incomeMinor.type, ['integer', 'null']);
  assert.equal(allocation.properties.incomeMinor.minimum, 0);
});

Then('o contrato permite a edição da renda somente ao próprio titular vinculado à casa', function () {
  const edit = this.contract.paths[house + '/finance/incomes/{month}/{userId}'].put;
  assert.equal(edit['x-requires-own-user-id'], true);
  assert.deepEqual(edit['x-allowed-house-roles'], ['CREATOR_RESIDENT', 'RESIDENT']);
  assert.match(edit.description, /corresponder ao usuário autenticado/);
  assert.ok(edit.responses['403']);
});

Then('o contrato permite que moradores da casa registrem, editem e marquem despesas como pagas', function () {
  const { paths, components } = this.contract;
  const expenses = house + '/finance/expenses';
  const operations = [
    paths[expenses].post,
    paths[expenses + '/{expenseId}'].patch,
    paths[expenses + '/{expenseId}/payment'].put,
  ];
  for (const operation of operations) {
    assert.deepEqual(operation['x-allowed-house-roles'], ['CREATOR_RESIDENT', 'RESIDENT']);
    assert.match(operation.description, /vínculo ativo/);
    assert.ok(hasHeader(operation, 'X-CSRF-TOKEN'));
    assert.ok(operation.responses['403']);
  }
  assert.equal(components.schemas.ExpensePatch.minProperties, 1);
  assert.ok(!components.schemas.ExpensePatch.properties.paymentStatus);
});

Then('o contrato exige data de pagamento e permite desfazer a marcação', function () {
  const { paths, components } = this.contract;
  const payment = paths[house + '/finance/expenses/{expenseId}/payment'];
  assert.deepEqual(components.schemas.PaymentInput.required, ['paidOn']);
  assert.equal(components.schemas.Expense.properties.paidOn.format, 'date');
  assert.deepEqual(payment.delete['x-allowed-house-roles'], payment.put['x-allowed-house-roles']);
  assert.ok(hasHeader(payment.delete, 'X-CSRF-TOKEN'));
  assert.ok(payment.delete.responses['200']);
  assert.equal(payment.delete.requestBody, undefined);
});

Then('o contrato limita o recálculo ao mês editado', function () {
  const finance = house + '/finance';
  const write = this.contract.paths[finance + '/incomes/{month}/{userId}'].put;
  const summary = this.contract.paths[finance + '/summary'].get;
  assert.equal(write['x-recalculation-scope'], 'REQUESTED_MONTH_ONLY');
  assert.match(summary.description, /rendas de referência do mês solicitado/);
});

Then('o contrato distingue as parcelas pendentes e documenta o arredondamento em centavos', function () {
  const { paths, components } = this.contract;
  const get = paths[house + '/finance/summary'].get;
  const { FinanceSummary, Allocation } = components.schemas;
  assert.equal(get['x-rounding-allocation'], 'LARGEST_REMAINDER_PER_EXPENSE');
  assert.deepEqual(FinanceSummary.properties.allocationPendingReason.enum, ['MISSING_INCOME', 'ZERO_TOTAL_INCOME']);
  assert.ok(FinanceSummary.allOf[0].then.required.includes('allocationPendingReason'));
  assert.deepEqual(Allocation.properties.sharedOwedMinor.type, ['integer', 'null']);
  assert.equal(Allocation.properties.individualOwedMinor.type, 'integer');
});

Then('as rotas financeiras aplicam a mesma regra de acesso e os totais excluem despesas sem vencimento', function () {
  const finance = house + '/finance';
  const paths = this.contract.paths;
  for (const [path, item] of Object.entries(paths)) {
    if (!path.startsWith(finance + '/')) continue;
    for (const operation of Object.values(item)) {
      assert.deepEqual(operation['x-allowed-house-roles'], ['CREATOR_RESIDENT', 'RESIDENT'], path);
    }
  }
  assert.match(paths[finance + '/summary'].get.description, /sem vencimento não compõem totais/);
  assert.equal(paths[finance + '/incomes/{month}/{userId}'].delete, undefined);
});

Then('o contrato documenta os campos, os estados e as permissões de manutenção', function () {
  const { paths, components } = this.contract;
  const cases = house + '/maintenance-cases';
  const list = paths[cases].get;
  const create = paths[cases].post;
  const edit = paths[cases + '/{caseId}'].patch;
  assert.deepEqual(components.schemas.MaintenanceInput.required, ['title']);
  assert.deepEqual(components.schemas.Maintenance.properties.status.enum, ['OPEN', 'IN_PROGRESS', 'COMPLETED']);
  assert.ok(list['x-allowed-house-roles'].includes('VISITOR'));
  assert.ok(create['x-allowed-house-roles'].includes('CHILD_RESIDENT'));
  assert.ok(!create['x-allowed-house-roles'].includes('VISITOR'));
  assert.deepEqual(edit['x-allowed-house-roles'], ['CREATOR_RESIDENT', 'RESIDENT']);
  assert.ok(edit.responses['409']);
});

Then('a agenda distingue eventos pessoais e exige confirmação para importar eventos externos', function () {
  const agenda = house + '/calendar';
  const { paths, components } = this.contract;
  assert.equal(components.schemas.CalendarEventInput.properties.visibility.default, 'PERSONAL');
  assert.equal(components.schemas.CalendarImportSelection.properties.visibility.default, 'PERSONAL');
  assert.deepEqual(components.schemas.CalendarConnectInput.properties.provider.enum, ['GOOGLE', 'MICROSOFT']);
  const preview = paths[agenda + '/imports/previews'].post;
  const confirm = paths[agenda + '/imports/previews/{previewId}/confirm'].post;
  assert.ok(preview.requestBody.content['multipart/form-data']);
  assert.match(preview.description, /Nenhum compromisso é gravado/);
  assert.ok(hasHeader(confirm, 'X-CSRF-TOKEN'));
  assert.deepEqual(confirm['x-allowed-house-roles'], ['CREATOR_RESIDENT', 'RESIDENT']);
});

Then('o contrato permite limpar a refeição e mantém a lista de compras separada', function () {
  const meal = this.contract.paths[house + '/meal-plan/{date}/{mealType}'].put;
  assert.match(meal.description, /lista de compras permanece inalterada/);
  assert.ok(this.contract.components.schemas.MealInput.properties.description.type.includes('null'));
});

Then('o painel separa contagem, falha de consulta e indicadores financeiros protegidos', function () {
  const { paths, components } = this.contract;
  const dashboard = paths[house + '/dashboard'].get;
  const schema = components.schemas.Dashboard;
  assert.deepEqual(dashboard['x-financial-indicator-roles'], ['CREATOR_RESIDENT', 'RESIDENT']);
  assert.equal(schema.properties.shoppingPending.minimum, 0);
  assert.match(schema.properties.tasksOpen.description, /outros moradores e sem responsável/);
  assert.ok(schema.properties.unavailableIndicators.items.enum.includes('tasksOpen'));
  assert.ok(!schema.required?.includes('financialPending'));
});

Then('Viagens usa apenas destino obrigatório e anotações opcionais de roteiro', function () {
  const { paths, components } = this.contract;
  const input = components.schemas.TripInput;
  assert.deepEqual(input.required, ['destination']);
  assert.deepEqual(Object.keys(input.properties).sort(), ['destination', 'itineraryNotes']);
  assert.equal(paths[house + '/trip-ideas'], undefined);
  assert.ok(paths[house + '/trips'].post);
  assert.ok(paths[house + '/trips/{tripId}'].put);
});

Then('o contrato exige apenas o título da meta e limita a edição ao criador', function () {
  const { paths, components } = this.contract;
  const goals = house + '/goals';
  assert.deepEqual(components.schemas.GoalInput.required, ['title']);
  assert.deepEqual(Object.keys(components.schemas.GoalInput.properties).sort(), ['nextStep', 'scope', 'title']);
  assert.equal(components.schemas.GoalInput.properties.scope.default, 'PERSONAL');
  assert.equal(paths[goals + '/{goalId}'].patch['x-requires-creator'], true);
  assert.equal(components.schemas.GoalPatch.properties.completed.const, true);
});
