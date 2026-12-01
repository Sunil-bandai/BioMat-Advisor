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

// Arbitrary values to exercise the rules only. Deleted again at the end.
const materialBody = (name, basis) => ({
  name,
  category: 'metal alloy',
  applications: ['orthopedic'],
  strengthBasis: basis,
  properties: { yieldStrengthMPa: 500, elasticModulusGPa: 100, corrosionResistance: 7, biocompatibility: 8, costTier: 3 },
  provenance: Object.fromEntries(KEYS.map((k) => [k, { sourceIndex: 0, note: 'test fixture' }])),
  sources: [{ title: 'Test fixture source', url: 'https://example.org/paper' }],
});

const engineer = { name: 'Cmp Engineer', email: `cmp.eng.${stamp}@example.com`, password: 'Test1234pass', role: 'engineer' };
const supplier = { name: 'Cmp Supplier', email: `cmp.sup.${stamp}@example.com`, password: 'Test1234pass', role: 'supplier' };

let adminToken;
let engToken;
let supToken;
const ids = []; // the two test materials, removed again in after()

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
  return { status: res.status, json };
}

async function registerAndLogin(user) {
  const reg = await call('POST', '/auth/register', user);
  assert.equal(reg.status, 201);
  const login = await call('POST', '/auth/login', { email: user.email, password: user.password });
  assert.equal(login.status, 200);
  return login.json.data.token;
}

after(async () => {
  for (const id of ids) await call('DELETE', `/materials/${id}`, null, adminToken);
});

test('admin can log in', async () => {
  const { status, json } = await call('POST', '/auth/login', { email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
  assert.equal(status, 200);
  adminToken = json.data.token;
});

test('engineer and supplier register and log in', async () => {
  engToken = await registerAndLogin(engineer);
  supToken = await registerAndLogin(supplier);
});

test('admin creates two test materials with different strength bases', async () => {
  const a = await call('POST', '/materials', materialBody(`ZZ Compare A ${stamp}`, 'yield'), adminToken);
  const b = await call('POST', '/materials', materialBody(`ZZ Compare B ${stamp}`, 'flexural'), adminToken);
  assert.equal(a.status, 201);
  assert.equal(b.status, 201);
  ids.push(a.json.data.material.id, b.json.data.material.id);
});

test('comparing needs a login', async () => {
  const { status } = await call('GET', `/materials/compare?ids=${ids[0]},${ids[1]}`);
  assert.equal(status, 401);
});

test('an engineer gets the materials in the requested order, with provenance and sources', async () => {
  const { status, json } = await call('GET', `/materials/compare?ids=${ids[1]},${ids[0]}`, null, engToken);
  assert.equal(status, 200);
  assert.deepEqual(json.data.materials.map((m) => m.id), [ids[1], ids[0]]);
  assert.equal(json.data.materials[0].provenance.costTier.sourceIndex, 0);
  assert.equal(json.data.materials[0].sources.length, 1);
  assert.equal(json.data.usedDemoData, false);
});

test('mixed strength bases produce a warning', async () => {
  const { json } = await call('GET', `/materials/compare?ids=${ids[0]},${ids[1]}`, null, engToken);
  assert.ok(json.data.warnings.some((w) => w.includes('different tests')));
});

test('a supplier can compare too (reads are open to every logged-in role)', async () => {
  const { status } = await call('GET', `/materials/compare?ids=${ids[0]},${ids[1]}`, null, supToken);
  assert.equal(status, 200);
});

test('fewer than 2 ids is rejected', async () => {
  const { status } = await call('GET', `/materials/compare?ids=${ids[0]}`, null, engToken);
  assert.equal(status, 400);
});

test('more than 4 ids is rejected', async () => {
  const five = ['1', '2', '3', '4', '5'].map((c) => c.repeat(24)).join(',');
  const { status } = await call('GET', `/materials/compare?ids=${five}`, null, engToken);
  assert.equal(status, 400);
});

test('repeated ids are rejected', async () => {
  const { status } = await call('GET', `/materials/compare?ids=${ids[0]},${ids[0]}`, null, engToken);
  assert.equal(status, 400);
});

test('a malformed id is rejected', async () => {
  const { status } = await call('GET', `/materials/compare?ids=${ids[0]},not-an-id`, null, engToken);
  assert.equal(status, 400);
});

test('array-style query injection is rejected', async () => {
  const { status } = await call('GET', `/materials/compare?ids[]=${ids[0]}&ids[]=${ids[1]}`, null, engToken);
  assert.equal(status, 400);
});

test('an id that does not exist returns 404', async () => {
  const { status } = await call('GET', `/materials/compare?ids=${ids[0]},${'1'.repeat(24)}`, null, engToken);
  assert.equal(status, 404);
});

test('demo materials are hidden from engineers but visible to the admin', async (t) => {
  const list = await call('GET', `/materials?q=${encodeURIComponent('DEMO Alloy')}`, null, adminToken);
  const demo = list.json.data.materials.filter((m) => m.isDemo);
  if (demo.length === 0) return t.skip('Run npm run seed-demo first');

  const query = `/materials/compare?ids=${demo[0].id},${ids[0]}`;
  const asAdmin = await call('GET', query, null, adminToken);
  assert.equal(asAdmin.status, 200);
  assert.equal(asAdmin.json.data.usedDemoData, true);
  const asEngineer = await call('GET', query, null, engToken);
  assert.equal(asEngineer.status, 404);
});
