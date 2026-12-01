import { test } from 'node:test';
import assert from 'node:assert/strict';

const BASE = process.env.API_URL || 'http://localhost:5000/api';
const stamp = Date.now();
const user = {
  name: 'Test Engineer',
  email: `engineer.${stamp}@example.com`,
  password: 'Test1234pass',
  role: 'engineer',
};

let token;
let userId;

async function call(method, path, body, headers = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });
  let json = null;
  try {
    json = await res.json();
  } catch {
    // some responses may have no body
  }
  return { status: res.status, json };
}

test('register an engineer returns 201 and never exposes the hash', async () => {
  const { status, json } = await call('POST', '/auth/register', user);
  assert.equal(status, 201);
  assert.equal(json.data.user.role, 'engineer');
  assert.equal('passwordHash' in json.data.user, false);
  userId = json.data.user.id;
});

test('registering as admin is refused (role escalation)', async () => {
  const { status, json } = await call('POST', '/auth/register', {
    ...user,
    email: `admin.try.${stamp}@example.com`,
    role: 'admin',
  });
  assert.equal(status, 400);
  assert.equal(json.error.code, 'VALIDATION_ERROR');
});

test('duplicate email returns 409', async () => {
  const { status } = await call('POST', '/auth/register', user);
  assert.equal(status, 409);
});

test('wrong password and unknown email give the same generic message', async () => {
  const wrong = await call('POST', '/auth/login', { email: user.email, password: 'WrongPass123' });
  const unknown = await call('POST', '/auth/login', { email: `nobody.${stamp}@example.com`, password: 'WrongPass123' });
  assert.equal(wrong.status, 401);
  assert.equal(unknown.status, 401);
  assert.equal(wrong.json.error.message, unknown.json.error.message);
});

test('correct login returns a token', async () => {
  const { status, json } = await call('POST', '/auth/login', { email: user.email, password: user.password });
  assert.equal(status, 200);
  assert.ok(json.data.token);
  token = json.data.token;
});

test('/auth/me works with the token and fails without it', async () => {
  const ok = await call('GET', '/auth/me', null, { Authorization: `Bearer ${token}` });
  assert.equal(ok.status, 200);
  assert.equal(ok.json.data.user.email, user.email);

  const none = await call('GET', '/auth/me');
  assert.equal(none.status, 401);
});

test('NoSQL injection in the login email is rejected', async () => {
  const { status, json } = await call('POST', '/auth/login', { email: { $gt: '' }, password: 'x' });
  assert.equal(status, 400);
  assert.equal(json.error.code, 'VALIDATION_ERROR');
});

test('a forged "alg none" token claiming to be admin is rejected', async () => {
  const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url');
  const forged = `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ sub: userId, role: 'admin' })}.`;
  const { status } = await call('GET', '/auth/me', null, { Authorization: `Bearer ${forged}` });
  assert.equal(status, 401);
});

test('an engineer cannot use the admin-only ML health route', async () => {
  const { status } = await call('GET', '/health/ml', null, { Authorization: `Bearer ${token}` });
  assert.equal(status, 403);
});
