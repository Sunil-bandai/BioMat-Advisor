import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import { Material } from '../src/models/Material.js';
import { loadAndValidate } from './lib/materialData.js';

const args = new Set(process.argv.slice(2));
const demo = args.has('--demo');
const dryRun = args.has('--dry-run');
const purgeDemo = args.has('--purge-demo');

async function main() {
  if ((demo || purgeDemo) && process.env.NODE_ENV === 'production') {
    console.error('Refusing: demo data must never be loaded into or removed from a production database by script.');
    process.exitCode = 1;
    return;
  }

  if (purgeDemo) {
    await connectDB();
    const result = await Material.deleteMany({ isDemo: true });
    console.log(`Removed ${result.deletedCount} demo material(s).`);
    return;
  }

  const file = demo ? 'materials.demo.json' : 'materials.json';
  const { docs, errors, total } = await loadAndValidate(file, { demo });

  // All-or-nothing: if anything is wrong, nothing is written
  if (errors.length > 0) {
    console.error(`Nothing was written. ${errors.length} problem(s) in data/${file}:`);
    errors.forEach((e) => console.error(` - ${e}`));
    process.exitCode = 1;
    return;
  }
  if (total === 0) {
    console.log(`data/${file} is empty, so nothing to seed.`);
    return;
  }
  if (dryRun) {
    console.log(`Dry run OK: ${docs.length} material(s) would be written.`);
    return;
  }

  await connectDB();
  let created = 0;
  let updated = 0;
  for (const doc of docs) {
    // Upsert: update if the name exists, otherwise insert. Running twice never duplicates.
    const result = await Material.updateOne(
      { name: doc.name },
      { $set: doc },
      { upsert: true, collation: { locale: 'en', strength: 2 } },
    );
    if (result.upsertedCount) created += 1;
    else updated += 1;
  }
  console.log(`Done: ${created} created, ${updated} updated${demo ? ' (DEMO data)' : ''}.`);
}

try {
  await main();
} finally {
  await mongoose.disconnect();
}
