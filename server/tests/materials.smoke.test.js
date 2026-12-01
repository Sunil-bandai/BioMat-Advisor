import { test, after } from 'node:test';
import assert from 'node:assert/strict';

const BASE = process.env.API_URL || 'http://localhost:5000/api';
const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error('ADMIN_EMAIL and ADMIN_PASSWORD must be in server/.env (run: npm run seed-admin).');
  process.exit(1);
}

const stamp = Date.now();
const KEYS = ['yieldStrengthMPa', 'elasticModulusGPa', 'corrosionResistance', 'biocompatibility', 'costTier'];
const matName = `ZZ Test Alloy ${stamp}`;

// Arbitrary values to exercise the rules. Deleted again at the end. Run against a DEV database only.
const validMaterial = (name = matName) => ({
  name,
  category: 'metal alloy',
  applications: ['orthopedic'],
  strengthBasis: 'yield',
  properties: { yieldStrengthMPa: 500, elasticModulusGPa: 100, corrosionResistance: 7, biocompatibility: 8, costTier: 3 },
  provenance: Object.fromEntries(KEYS.map((k) => [k, { sourceIndex: 0, note: 'test fixture' }])),
  sources: [{ title: 'Test fixture source', url: 'https://example.org/paper' }],
});

const engineer = { name: 'Mat Tester', email: `mat.eng.${stamp}@example.com`, password: 'Test1234pass', role: 'engineer' };

let adminToken;
let adminId;
let engToken;
let engId;
let materialId;

async function call(method, path, body, token) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  let json = null;
  try {
    json = await res.json();
  } catch {
    // no body
  }
  return { status: res.status, json };
}

after(async () => {
  if (materialId) await call('DELETE', `/materials/${materialId}`, null, adminToken);
});

test('admin can log in', async () => {
  const { status, json } = await call('POST', '/auth/login', { email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
  assert.equal(status, 200);
  adminToken = json.data.token;
  adminId = json.data.user.id;
});

test('engineer registers and logs in', async () => {
  const reg = await call('POST', '/auth/register', engineer);
  assert.equal(reg.status, 201);
  engId = reg.json.data.user.id;
  const login = await call('POST', '/auth/login', { email: engineer.email, password: engineer.password });
  assert.equal(login.status, 200);
  engToken = login.json.data.token;
});

test('listing materials needs a login', async () => {
  const { status } = await call('GET', '/materials');
  assert.equal(status, 401);
});

test('an engineer cannot create a material', async () => {
  const { status } = await call('POST', '/materials', validMaterial(), engToken);
  assert.equal(status, 403);
});

test('admin creates a cited material, and isDemo stays false', async () => {
  const { status, json } = await call('POST', '/materials', validMaterial(), adminToken);
  assert.equal(status, 201);
  assert.equal(json.data.material.isDemo, false);
  materialId = json.data.material.id;
});

test('isDemo in the request body is rejected (mass assignment)', async () => {
  const { status } = await call('POST', '/materials', { ...validMaterial(`${matName} B`), isDemo: true }, adminToken);
  assert.equal(status, 400);
});

test('a provenance entry pointing at a missing source is rejected', async () => {
  const m = validMaterial(`${matName} C`);
  m.provenance.biocompatibility.sourceIndex = 5;
  const { status, json } = await call('POST', '/materials', m, adminToken);
  assert.equal(status, 400);
  assert.ok(json.error.details.some((d) => d.field.includes('sourceIndex')));
});

test('a real source with neither url nor doi is rejected', async () => {
  const m = validMaterial(`${matName} D`);
  m.sources = [{ title: 'No link at all' }];
  const { status, json } = await call('POST', '/materials', m, adminToken);
  assert.equal(status, 400);
  assert.ok(json.error.details.some((d) => d.field.startsWith('sources')));
});

test('the same name in different letter case returns 409', async () => {
  const { status } = await call('POST', '/materials', validMaterial(matName.toLowerCase()), adminToken);
  assert.equal(status, 409);
});

test('an engineer can list and open a real material', async () => {
  const list = await call('GET', `/materials?q=${encodeURIComponent(matName)}`, null, engToken);
  assert.equal(list.status, 200);
  assert.equal(list.json.data.total, 1);
  const one = await call('GET', `/materials/${materialId}`, null, engToken);
  assert.equal(one.status, 200);
  assert.equal(one.json.data.material.name, matName);
});

test('query-string injection is rejected', async () => {
  const { status } = await call('GET', '/materials?category[$ne]=x', null, engToken);
  assert.equal(status, 400);
});

test('a malformed id returns 400', async () => {
  const { status } = await call('GET', '/materials/not-an-id', null, engToken);
  assert.equal(status, 400);
});

test('admin updates a material', async () => {
  const m = validMaterial();
  m.properties.costTier = 2;
  const { status, json } = await call('PUT', `/materials/${materialId}`, m, adminToken);
  assert.equal(status, 200);
  assert.equal(json.data.material.properties.costTier, 2);
});

test('an engineer cannot update or delete a material', async () => {
  const put = await call('PUT', `/materials/${materialId}`, validMaterial(), engToken);
  const del = await call('DELETE', `/materials/${materialId}`, null, engToken);
  assert.equal(put.status, 403);
  assert.equal(del.status, 403);
});

test('an engineer cannot list users', async () => {
  const { status } = await call('GET', '/admin/users', null, engToken);
  assert.equal(status, 403);
});

test('an admin cannot block themselves', async () => {
  const { status } = await call('PATCH', `/admin/users/${adminId}/status`, { status: 'blocked' }, adminToken);
  assert.equal(status, 400);
});

test('blocking a user locks out their existing token immediately', async () => {
  const block = await call('PATCH', `/admin/users/${engId}/status`, { status: 'blocked' }, adminToken);
  assert.equal(block.status, 200);
  const me = await call('GET', '/auth/me', null, engToken);
  assert.equal(me.status, 401);
});

test('admin deletes the material and it is gone', async () => {
  const del = await call('DELETE', `/materials/${materialId}`, null, adminToken);
  assert.equal(del.status, 200);
  const get = await call('GET', `/materials/${materialId}`, null, adminToken);
  assert.equal(get.status, 404);
  materialId = null;
});
