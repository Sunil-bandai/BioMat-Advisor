import { test, after } from 'node:test';
import assert from 'node:assert/strict';

const BASE = process.env.API_URL || 'http://localhost:5000/api';
const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error('ADMIN_EMAIL and ADMIN_PASSWORD must be in server/.env (run: npm run seed-admin).');
  process.exit(1);
}

const stamp = Date.now();
const weights = (over = {}) => ({
  yieldStrengthMPa: 5,
  elasticModulusGPa: 5,
  corrosionResistance: 5,
  biocompatibility: 5,
  costTier: 5,
  ...over,
});
const body = (over = {}) => ({ application: 'orthopedic', weights: weights(), ...over });

const engineer = { name: 'Sel Engineer', email: `sel.eng.${stamp}@example.com`, password: 'Test1234pass', role: 'engineer' };
const supplier = { name: 'Sel Supplier', email: `sel.sup.${stamp}@example.com`, password: 'Test1234pass', role: 'supplier' };

let adminToken;
let engToken;
let supToken;
let adminSelectionId;
const created = []; // { id, token }, removed again in after()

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

after(async () => {
  for (const { id, token } of created) await call('DELETE', `/selections/${id}`, null, token);
});

async function registerAndLogin(user) {
  const reg = await call('POST', '/auth/register', user);
  assert.equal(reg.status, 201);
  const login = await call('POST', '/auth/login', { email: user.email, password: user.password });
  assert.equal(login.status, 200);
  return login.json.data.token;
}

test('admin can log in', async () => {
  const { status, json } = await call('POST', '/auth/login', { email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
  assert.equal(status, 200);
  adminToken = json.data.token;
});

test('engineer and supplier register and log in', async () => {
  engToken = await registerAndLogin(engineer);
  supToken = await registerAndLogin(supplier);
});

test('selections need a login', async () => {
  const { status } = await call('POST', '/selections', body());
  assert.equal(status, 401);
});

test('a supplier cannot create or list selections', async () => {
  const post = await call('POST', '/selections', body(), supToken);
  const get = await call('GET', '/selections', null, supToken);
  assert.equal(post.status, 403);
  assert.equal(get.status, 403);
});

test('only an admin may include demo materials', async () => {
  const { status } = await call('POST', '/selections', body({ includeDemo: true }), engToken);
  assert.equal(status, 403);
});

test('all-zero weights are rejected', async () => {
  const zero = weights({ yieldStrengthMPa: 0, elasticModulusGPa: 0, corrosionResistance: 0, biocompatibility: 0, costTier: 0 });
  const { status, json } = await call('POST', '/selections', body({ weights: zero }), engToken);
  assert.equal(status, 400);
  assert.equal(json.error.code, 'VALIDATION_ERROR');
});

test('extra fields such as userId are rejected (mass assignment)', async () => {
  const { status } = await call('POST', '/selections', { ...body(), userId: 'abc' }, engToken);
  assert.equal(status, 400);
});

test('an unknown application is rejected', async () => {
  const { status } = await call('POST', '/selections', body({ application: 'cardiac' }), engToken);
  assert.equal(status, 400);
});

test('admin ranks demo materials and gets warnings and sensitivity', async () => {
  const { status, json } = await call('POST', '/selections', body({ includeDemo: true }), adminToken);
  assert.equal(status, 201);
  const sel = json.data.selection;
  adminSelectionId = sel.id;
  created.push({ id: sel.id, token: adminToken });

  const { ranking, warnings, sensitivity, weightsUsed } = sel.result;
  assert.ok(ranking.length >= 4);
  assert.deepEqual(ranking.map((r) => r.rank), ranking.map((_, i) => i + 1));
  assert.ok(ranking.some((r) => r.name === 'DEMO Alloy A'));
  assert.equal(sel.usedDemoData, true);
  assert.ok(warnings.some((w) => w.includes('different tests'))); // demo set mixes yield and ultimate-tensile
  assert.equal(sensitivity.scenarios, 10); // five active weights x two factors
  assert.ok(sensitivity.ranges.every((r) => r.bestRank <= r.baseRank && r.baseRank <= r.worstRank));
  assert.ok(Math.abs(Object.values(weightsUsed).reduce((a, b) => a + b, 0) - 1) < 1e-9);
});

test('a strength basis filter excludes other bases', async () => {
  const { status, json } = await call('POST', '/selections', body({ includeDemo: true, strengthBasisFilter: 'yield' }), adminToken);
  assert.equal(status, 201);
  created.push({ id: json.data.selection.id, token: adminToken });
  const { ranking, excluded } = json.data.selection.result;
  assert.ok(['DEMO Alloy A', 'DEMO Alloy B', 'DEMO Polymer C'].every((n) => ranking.some((r) => r.name === n)));
  assert.ok(excluded.some((e) => e.name === 'DEMO Composite E'));
});

test('when nothing qualifies, an empty ranking with a warning is saved', async () => {
  const { status, json } = await call(
    'POST',
    '/selections',
    body({ includeDemo: true, constraints: { minYieldStrengthMPa: 5000 } }),
    adminToken,
  );
  assert.equal(status, 201);
  created.push({ id: json.data.selection.id, token: adminToken });
  const { ranking, excluded, warnings } = json.data.selection.result;
  assert.equal(ranking.length, 0);
  assert.ok(excluded.length >= 4);
  assert.ok(warnings.some((w) => w.includes('No material')));
});

test('an engineer never receives demo materials', async () => {
  const { status, json } = await call('POST', '/selections', body(), engToken);
  assert.ok([201, 404].includes(status)); // 404 if no real material exists yet
  if (status === 201) {
    created.push({ id: json.data.selection.id, token: engToken });
    assert.equal(json.data.selection.usedDemoData, false);
    assert.ok(json.data.selection.result.ranking.every((r) => !r.name.startsWith('DEMO')));
  }
});

test('listing returns only your own selections', async () => {
  const { status, json } = await call('GET', '/selections?limit=5', null, adminToken);
  assert.equal(status, 200);
  assert.ok(json.data.total >= 3);
  assert.ok(json.data.selections[0].id);
  assert.equal(json.data.selections[0].application, 'orthopedic');
});

test('another user cannot open your selection', async () => {
  const own = await call('GET', `/selections/${adminSelectionId}`, null, adminToken);
  assert.equal(own.status, 200);
  const other = await call('GET', `/selections/${adminSelectionId}`, null, engToken);
  assert.equal(other.status, 404);
});

test('a malformed id returns 400', async () => {
  const { status } = await call('GET', '/selections/not-an-id', null, adminToken);
  assert.equal(status, 400);
});

test('you can delete your own selection and it is gone', async () => {
  const del = await call('DELETE', `/selections/${adminSelectionId}`, null, adminToken);
  assert.equal(del.status, 200);
  const get = await call('GET', `/selections/${adminSelectionId}`, null, adminToken);
  assert.equal(get.status, 404);
});
