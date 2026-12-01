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
const materialBody = (name) => ({
  name,
  category: 'metal alloy',
  applications: ['orthopedic'],
  strengthBasis: 'yield',
  properties: { yieldStrengthMPa: 500, elasticModulusGPa: 100, corrosionResistance: 7, biocompatibility: 8, costTier: 3 },
  provenance: Object.fromEntries(KEYS.map((k) => [k, { sourceIndex: 0, note: 'test fixture' }])),
  sources: [{ title: 'Test fixture source', url: 'https://example.org/paper' }],
});

const user = (label, role) => ({
  name: `Sup ${label}`,
  email: `sup.${label}.${stamp}@example.com`,
  password: 'Test1234pass',
  role,
});
const supplierA = user('a', 'supplier');
const supplierB = user('b', 'supplier');
const engineer = user('eng', 'engineer');
const companyA = `ZZ Test Metals A ${stamp}`;
const companyB = `ZZ Test Metals B ${stamp}`;

let adminToken;
let supAToken;
let supBToken;
let engToken;
let supAId;
let supBId;
let materialId;
let cheapId; // product of supplier A, price 400
let dearId; // product of supplier A, price 500.5
const productIds = [];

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

async function registerAndLogin(u) {
  const reg = await call('POST', '/auth/register', u);
  assert.equal(reg.status, 201);
  const login = await call('POST', '/auth/login', { email: u.email, password: u.password });
  assert.equal(login.status, 200);
  return login.json.data.token;
}

const product = (over = {}) => ({ materialId, grade: 'G-100', price: 500.5, unit: 'per kg', stock: 10, ...over });

after(async () => {
  // Suppliers may always remove their own listings, even when unverified
  for (const id of productIds) await call('DELETE', `/products/${id}`, null, supAToken);
  if (materialId) await call('DELETE', `/materials/${materialId}`, null, adminToken);
});

test('admin can log in', async () => {
  const { status, json } = await call('POST', '/auth/login', { email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
  assert.equal(status, 200);
  adminToken = json.data.token;
});

test('two suppliers and an engineer register and log in', async () => {
  supAToken = await registerAndLogin(supplierA);
  supBToken = await registerAndLogin(supplierB);
  engToken = await registerAndLogin(engineer);
});

test('admin creates a real test material', async () => {
  const { status, json } = await call('POST', '/materials', materialBody(`ZZ Supplier Test ${stamp}`), adminToken);
  assert.equal(status, 201);
  materialId = json.data.material.id;
});

test('a supplier without a profile cannot list products', async () => {
  const { status } = await call('POST', '/products', product(), supAToken);
  assert.equal(status, 403);
});

test('an engineer cannot use the supplier routes', async () => {
  const profile = await call('GET', '/suppliers/me', null, engToken);
  const create = await call('POST', '/products', product(), engToken);
  assert.equal(profile.status, 403);
  assert.equal(create.status, 403);
});

test('suppliers create profiles and start unverified', async () => {
  const a = await call('PUT', '/suppliers/me', { company: companyA }, supAToken);
  const b = await call('PUT', '/suppliers/me', { company: companyB }, supBToken);
  assert.equal(a.status, 200);
  assert.equal(b.status, 200);
  assert.equal(a.json.data.supplier.verified, false);
  supAId = a.json.data.supplier.id;
  supBId = b.json.data.supplier.id;
});

test('verified: true in the profile body is rejected (mass assignment)', async () => {
  const { status } = await call('PUT', '/suppliers/me', { company: companyA, verified: true }, supAToken);
  assert.equal(status, 400);
});

test('an unverified supplier cannot list products', async () => {
  const { status, json } = await call('POST', '/products', product(), supAToken);
  assert.equal(status, 403);
  assert.ok(json.error.message.includes('verify'));
});

test('an engineer cannot verify a supplier', async () => {
  const { status } = await call('PATCH', `/admin/suppliers/${supAId}/verification`, { verified: true }, engToken);
  assert.equal(status, 403);
});

test('admin verifies both suppliers', async () => {
  const a = await call('PATCH', `/admin/suppliers/${supAId}/verification`, { verified: true }, adminToken);
  const b = await call('PATCH', `/admin/suppliers/${supBId}/verification`, { verified: true }, adminToken);
  assert.equal(a.status, 200);
  assert.equal(b.status, 200);
  assert.equal(a.json.data.supplier.verified, true);
});

test('a verified supplier creates two listings', async () => {
  const dear = await call('POST', '/products', product({ grade: 'G-100', price: 500.5 }), supAToken);
  const cheap = await call('POST', '/products', product({ grade: 'G-200', price: 400 }), supAToken);
  assert.equal(dear.status, 201);
  assert.equal(cheap.status, 201);
  dearId = dear.json.data.product.id;
  cheapId = cheap.json.data.product.id;
  productIds.push(dearId, cheapId);
});

test('invalid products are rejected', async () => {
  const negative = await call('POST', '/products', product({ grade: 'X1', price: -5 }), supAToken);
  const threeDecimals = await call('POST', '/products', product({ grade: 'X2', price: 10.005 }), supAToken);
  const extraField = await call('POST', '/products', { ...product({ grade: 'X3' }), supplierId: supBId }, supAToken);
  assert.equal(negative.status, 400);
  assert.equal(threeDecimals.status, 400);
  assert.equal(extraField.status, 400);
});

test('a product for an unknown material returns 404', async () => {
  const { status } = await call('POST', '/products', product({ materialId: '1'.repeat(24), grade: 'X4' }), supAToken);
  assert.equal(status, 404);
});

test('the same grade in a different letter case returns 409', async () => {
  const { status } = await call('POST', '/products', product({ grade: 'g-100' }), supAToken);
  assert.equal(status, 409);
});

test('an engineer sees the offers, cheapest first, with the supplier name', async () => {
  const { status, json } = await call('GET', `/products?materialId=${materialId}`, null, engToken);
  assert.equal(status, 200);
  assert.equal(json.data.total, 2);
  assert.deepEqual(json.data.products.map((p) => p.price), [400, 500.5]);
  assert.equal(json.data.products[0].supplier.company, companyA);
  assert.equal('supplierId' in json.data.products[0], false);
});

test("another supplier cannot edit or delete your product (404)", async () => {
  const put = await call('PUT', `/products/${cheapId}`, { grade: 'G-200', price: 1, unit: 'per kg', stock: 1 }, supBToken);
  const del = await call('DELETE', `/products/${cheapId}`, null, supBToken);
  assert.equal(put.status, 404);
  assert.equal(del.status, 404);
});

test('a supplier can update their own product', async () => {
  const { status, json } = await call('PUT', `/products/${cheapId}`, { grade: 'G-200', price: 450, unit: 'per kg', stock: 5 }, supAToken);
  assert.equal(status, 200);
  assert.equal(json.data.product.price, 450);
});

test('removing verification hides the offers, and verifying again restores them', async () => {
  const off = await call('PATCH', `/admin/suppliers/${supAId}/verification`, { verified: false }, adminToken);
  assert.equal(off.status, 200);
  const hidden = await call('GET', `/products?materialId=${materialId}`, null, engToken);
  assert.equal(hidden.json.data.total, 0);

  await call('PATCH', `/admin/suppliers/${supAId}/verification`, { verified: true }, adminToken);
  const shown = await call('GET', `/products?materialId=${materialId}`, null, engToken);
  assert.equal(shown.json.data.total, 2);
});

test('a material that has products cannot be deleted', async () => {
  const { status } = await call('DELETE', `/materials/${materialId}`, null, adminToken);
  assert.equal(status, 409);
});

test('suppliers see only their own listings', async () => {
  const a = await call('GET', '/products/mine', null, supAToken);
  const b = await call('GET', '/products/mine', null, supBToken);
  assert.equal(a.json.data.products.length, 2);
  assert.equal(b.json.data.products.length, 0);
});

test('renaming the company resets verification', async () => {
  const { status, json } = await call('PUT', '/suppliers/me', { company: `${companyA} Renamed` }, supAToken);
  assert.equal(status, 200);
  assert.equal(json.data.verificationReset, true);
  assert.equal(json.data.supplier.verified, false);
  const hidden = await call('GET', `/products?materialId=${materialId}`, null, engToken);
  assert.equal(hidden.json.data.total, 0);
});
