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

When('envio um convite de Visitante à conta fictícia destinatária', async function () {
  const recipientEmail = process.env.APP_TEST_INVITEE_EMAIL;
  this.inviteeCookie = process.env.APP_TEST_INVITEE_COOKIE;
  assert.ok(recipientEmail && this.inviteeCookie, 'Informe o e-mail e o cookie da conta destinatária de teste.');
  const response = await call(this, '/api/v1/houses/' + this.createdHouse.id + '/invitations', this.sessionCookie, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': this.csrfToken },
    body: JSON.stringify({ recipientEmail, role: 'VISITOR' }),
  });
  assert.equal(response.status, 201);
  this.invitation = await response.json();
  assert.equal(this.invitation.status, 'PENDING');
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