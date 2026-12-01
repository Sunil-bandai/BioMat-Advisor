import { loadAndValidate } from './lib/materialData.js';

const demo = process.argv.includes('--demo');
const file = demo ? 'materials.demo.json' : 'materials.json';

const { docs, errors, total } = await loadAndValidate(file, { demo });
console.log(`Checking data/${file}`);

if (errors.length > 0) {
  console.error(`\n${errors.length} problem(s) found:`);
  errors.forEach((e) => console.error(` - ${e}`));
  process.exit(1);
}

if (total === 0) {
  console.log('The file is empty. Add materials by following docs/data-curation-protocol.md.');
} else {
  console.table(
    docs.map((d) => ({ name: d.name, category: d.category, strengthBasis: d.strengthBasis, sources: d.sources.length })),
  );
  console.log(`OK: ${docs.length} material(s) valid.`);
}
