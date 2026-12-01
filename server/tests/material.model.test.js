import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Material } from '../src/models/Material.js';

const prov = (index = 0) => ({ sourceIndex: index, note: 'test fixture' });

// Arbitrary numbers for testing the rules only. Not real material data.
const valid = () => ({
  name: 'Test Material',
  category: 'metal alloy',
  applications: ['orthopedic'],
  strengthBasis: 'yield',
  properties: { yieldStrengthMPa: 500, elasticModulusGPa: 100, corrosionResistance: 7, biocompatibility: 8, costTier: 3 },
  provenance: {
    yieldStrengthMPa: prov(),
    elasticModulusGPa: prov(),
    corrosionResistance: prov(),
    biocompatibility: prov(),
    costTier: prov(),
  },
  sources: [{ title: 'Test fixture source', url: 'https://example.org/paper' }],
  isDemo: false,
});

async function errorPaths(entry) {
  try {
    await new Material(entry).validate();
    return [];
  } catch (err) {
    return Object.keys(err.errors ?? { unknown: err });
  }
}
const hasPath = (paths, part) => paths.some((p) => p.includes(part));

test('a complete, cited material passes', async () => {
  assert.deepEqual(await errorPaths(valid()), []);
});

test('a missing provenance entry is rejected', async () => {
  const m = valid();
  delete m.provenance.costTier;
  assert.ok(hasPath(await errorPaths(m), 'provenance'));
});

test('a provenance entry pointing at a non-existent source is rejected', async () => {
  const m = valid();
  m.provenance.biocompatibility = prov(5);
  assert.ok(hasPath(await errorPaths(m), 'provenance.biocompatibility.sourceIndex'));
});

test('a real source without url or doi is rejected', async () => {
  const m = valid();
  m.sources = [{ title: 'No link at all' }];
  assert.ok(hasPath(await errorPaths(m), 'sources.0'));
});

test('a demo material may omit the url and doi', async () => {
  const m = valid();
  m.isDemo = true;
  m.sources = [{ title: 'SYNTHETIC TEST DATA - not real' }];
  assert.deepEqual(await errorPaths(m), []);
});

test('no sources at all is rejected', async () => {
  const m = valid();
  m.sources = [];
  assert.ok(hasPath(await errorPaths(m), 'sources'));
});

test('a score above 10 is rejected', async () => {
  const m = valid();
  m.properties.corrosionResistance = 11;
  assert.ok(hasPath(await errorPaths(m), 'properties.corrosionResistance'));
});

test('a fractional cost tier is rejected', async () => {
  const m = valid();
  m.properties.costTier = 2.5;
  assert.ok(hasPath(await errorPaths(m), 'properties.costTier'));
});

test('an unknown category is rejected', async () => {
  const m = valid();
  m.category = 'wood';
  assert.ok(hasPath(await errorPaths(m), 'category'));
});

test('an invalid strengthBasis is rejected', async () => {
  const m = valid();
  m.strengthBasis = 'hardness';
  assert.ok(hasPath(await errorPaths(m), 'strengthBasis'));
});
