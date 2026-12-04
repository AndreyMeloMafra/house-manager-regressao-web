import assert from 'node:assert/strict';
import { When, Then } from '@cucumber/cucumber';

function call(world, path, cookie, options = {}) {
  return fetch(new URL(path, world.appUrl), {
    ...options,
    headers: { Cookie: cookie, ...options.headers },
    redirect: 'manual',
    signal: AbortSignal.timeout(15000),
  });
}

async function testInvitation(role) {
  const recipientEmail = process.env.APP_TEST_INVITEE_EMAIL;
  this.inviteeCookie = process.env.APP_TEST_INVITEE_COOKIE;
  assert.ok(recipientEmail && this.inviteeCookie, 'Informe o e-mail e o cookie da conta destinatária de teste.');
  const response = await call(this, '/api/v1/houses/' + this.createdHouse.id + '/invitations', this.sessionCookie, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': this.csrfToken },
    body: JSON.stringify({ recipientEmail, role }),
  });
  assert.equal(response.status, 201);
  this.invitation = await response.json();
  assert.equal(this.invitation.status, 'PENDING');
}

When('envio um convite de Visitante à conta fictícia destinatária', async function () {
  await testInvitation.call(this, 'VISITOR');
});

When('envio um convite de Morador infantil à conta fictícia destinatária', async function () {
  await testInvitation.call(this, 'CHILD_RESIDENT');
});

Then('o destinatário ainda não tem acesso à casa', async function () {
  const response = await call(this, '/api/v1/houses/' + this.createdHouse.id, this.inviteeCookie);
  assert.equal(response.status, 404);
});

When('o destinatário aceita o convite', async function () {
  const session = await call(this, '/api/v1/session', this.inviteeCookie);
  assert.equal(session.status, 200);
  const { csrfToken } = await session.json();
  const response = await call(this, '/api/v1/invitations/' + this.invitation.id + '/accept', this.inviteeCookie, {
    method: 'POST', headers: { 'X-CSRF-TOKEN': csrfToken },
  });
  assert.equal(response.status, 200);
  this.acceptedMember = await response.json();
});

Then('a casa aparece para o destinatário no papel convidado', async function () {
  const response = await call(this, '/api/v1/houses', this.inviteeCookie);
  assert.equal(response.status, 200);
  assert.ok((await response.json()).some(house => house.id === this.createdHouse.id));
  assert.equal(this.acceptedMember.role, 'VISITOR');
});

When('reenvio o convite à mesma conta', async function () {
  this.previousInvitation = this.invitation;
  const response = await call(this,
    '/api/v1/houses/' + this.createdHouse.id + '/invitations/' + this.invitation.id + '/resend', this.sessionCookie, {
      method: 'POST', headers: { 'X-CSRF-TOKEN': this.csrfToken },
    });
  assert.equal(response.status, 201);
  this.invitation = await response.json();
  assert.notEqual(this.invitation.id, this.previousInvitation.id);
  assert.equal(this.invitation.role, this.previousInvitation.role);
});

Then('o link anterior deixa de ser aceito', async function () {
  const response = await call(this, '/api/v1/invitations/' + this.previousInvitation.id, this.inviteeCookie);
  assert.equal(response.status, 409);
});
When('promovo o destinatário a Morador', async function () {
  this.promotionResponse = await call(this,
    '/api/v1/houses/' + this.createdHouse.id + '/members/' + this.acceptedMember.userId + '/role', this.sessionCookie, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': this.csrfToken },
      body: JSON.stringify({ role: 'RESIDENT' }),
    });
});

Then('o papel de Morador aparece na lista da casa', async function () {
  assert.equal(this.promotionResponse.status, 200);
  assert.equal((await this.promotionResponse.json()).role, 'RESIDENT');
  const response = await call(this, '/api/v1/houses/' + this.createdHouse.id + '/members', this.inviteeCookie);
  assert.equal(response.status, 200);
  const members = await response.json();
  assert.ok(members.some(member => member.userId === this.acceptedMember.userId && member.role === 'RESIDENT'));
});
When('confirmo a remoção do destinatário', async function () {
  const response = await call(this,
    '/api/v1/houses/' + this.createdHouse.id + '/members/' + this.acceptedMember.userId, this.sessionCookie, {
      method: 'DELETE', headers: { 'X-CSRF-TOKEN': this.csrfToken },
    });
  assert.equal(response.status, 204);
});

Then('a casa deixa de aparecer para o destinatário e seu acesso é recusado', async function () {
  const house = await call(this, '/api/v1/houses/' + this.createdHouse.id, this.inviteeCookie);
  assert.equal(house.status, 404);
  const list = await call(this, '/api/v1/houses', this.inviteeCookie);
  assert.equal(list.status, 200);
  assert.ok((await list.json()).every(item => item.id !== this.createdHouse.id));
});
When('o destinatário sai por conta própria da casa de teste', async function () {
  const session = await call(this, '/api/v1/session', this.inviteeCookie);
  assert.equal(session.status, 200);
  const { csrfToken } = await session.json();
  const response = await call(this,
    '/api/v1/houses/' + this.createdHouse.id + '/members/me', this.inviteeCookie, {
      method: 'DELETE', headers: { 'X-CSRF-TOKEN': csrfToken },
    });
  assert.equal(response.status, 204);
});

Then('o criador continua com acesso à casa', async function () {
  const response = await call(this, '/api/v1/houses/' + this.createdHouse.id, this.sessionCookie);
  assert.equal(response.status, 200);
});