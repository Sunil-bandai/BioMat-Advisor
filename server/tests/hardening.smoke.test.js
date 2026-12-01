import { test } from 'node:test';
import assert from 'node:assert/strict';

const BASE = process.env.API_URL || 'http://localhost:5000/api';
const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error('ADMIN_EMAIL and ADMIN_PASSWORD must be in server/.env (run: npm run seed-admin).');
  process.exit(1);
}

const stamp = Date.now();
const engineer = { name: 'Hard Engineer', email: `hard.eng.${stamp}@example.com`, password: 'Test1234pass', role: 'engineer' };

let adminToken;
let engToken;
let engId;

async function call(method, path, payload, token) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: payload ? JSON.stringify(payload) : undefined,
  });
  let json = null;
  try {
    json = await res.json();
  } catch {
    // no body
  }
  return { status: res.status, json, headers: res.headers };
}

test('admin can log in', async () => {
  const { status, json } = await call('POST', '/auth/login', { email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
  assert.equal(status, 200);
  adminToken = json.data.token;
});

test('engineer registers and logs in', async () => {
  const reg = await call('POST', '/auth/register', engineer);
  assert.equal(reg.status, 201);
  engId = reg.json.data.user.id;
  const login = await call('POST', '/auth/login', { email: engineer.email, password: engineer.password });
  assert.equal(login.status, 200);
  engToken = login.json.data.token;
});

test('responses carry security headers, hide the framework and are not cacheable', async () => {
  const { headers } = await call('GET', '/health');
  assert.equal(headers.get('x-content-type-options'), 'nosniff');
  assert.equal(headers.get('x-powered-by'), null);
  assert.ok((headers.get('cache-control') || '').includes('no-store'));
});

test('an unknown route returns a JSON 404', async () => {
  const { status, json } = await call('GET', '/no-such-route');
  assert.equal(status, 404);
  assert.equal(json.error.code, 'NOT_FOUND');
});

test('malformed JSON returns 400, not a crash', async () => {
  const res = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{"email": "oops',
  });
  const json = await res.json();
  assert.equal(res.status, 400);
  assert.equal(json.error.code, 'VALIDATION_ERROR');
});

test('a body over 100 kB returns 413', async () => {
  const { status, json } = await call('POST', '/auth/login', { email: 'a'.repeat(150000), password: 'x' });
  assert.equal(status, 413);
  assert.equal(json.error.code, 'PAYLOAD_TOO_LARGE');
});

test('CORS never reflects a foreign origin or uses a wildcard', async () => {
  const res = await fetch(`${BASE}/health`, { headers: { Origin: 'https://evil.example' } });
  const allowed = res.headers.get('access-control-allow-origin');
  assert.notEqual(allowed, 'https://evil.example');
  assert.notEqual(allowed, '*');
});

test('a token with a tampered signature is rejected', async () => {
  const bad = engToken.slice(0, -3) + (engToken.endsWith('AAA') ? 'BBB' : 'AAA');
  const { status } = await call('GET', '/auth/me', null, bad);
  assert.equal(status, 401);
});

test('an engineer cannot read the audit log', async () => {
  const { status } = await call('GET', '/admin/audit', null, engToken);
  assert.equal(status, 403);
});

test('the admin sees admin actions in the audit log, newest first, with who and what', async () => {
  const block = await call('PATCH', `/admin/users/${engId}/status`, { status: 'blocked' }, adminToken);
  assert.equal(block.status, 200);
  const unblock = await call('PATCH', `/admin/users/${engId}/status`, { status: 'active' }, adminToken);
  assert.equal(unblock.status, 200);

  const { status, json } = await call('GET', '/admin/audit?action=USER_BLOCK&limit=10', null, adminToken);
  assert.equal(status, 200);
  const entry = json.data.logs.find((l) => l.target === `user:${engId}`);
  assert.ok(entry, 'the block should be logged with its target');
  assert.equal(entry.user.email, ADMIN_EMAIL.toLowerCase());

  const all = await call('GET', '/admin/audit?limit=10', null, adminToken);
  const times = all.json.data.logs.map((l) => new Date(l.createdAt).getTime());
  assert.deepEqual(times, [...times].sort((a, b) => b - a));
});

test('the audit filter accepts only a plain action name', async () => {
  const lower = await call('GET', '/admin/audit?action=user_block', null, adminToken);
  const injection = await call('GET', '/admin/audit?action[$ne]=x', null, adminToken);
  const tooMany = await call('GET', '/admin/audit?limit=500', null, adminToken);
  assert.equal(lower.status, 400);
  assert.equal(injection.status, 400);
  assert.equal(tooMany.status, 400);
});
