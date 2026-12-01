import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { parse } from 'csv-parse/sync';

const csvPath = new URL('../../new/BioMat_Full_Dataset.csv', import.meta.url);
const outputPath = new URL('../data/materials.json', import.meta.url);

const median = (values) => {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b);
  if (!sorted.length) throw new Error('No numeric values to aggregate');
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2;
};

const cleanNote = (value) => String(value ?? '').trim().replace(/\s+/g, ' ').slice(0, 300);
const doi = (value) => {
  const cleaned = String(value ?? '').trim();
  return /^10\.\d{4,9}\/\S+$/.test(cleaned) ? cleaned : undefined;
};
const url = (value) => {
  const cleaned = String(value ?? '').trim();
  return /^https?:\/\S+$/.test(cleaned) ? cleaned : undefined;
};

const raw = await readFile(csvPath, 'utf8');
const rows = parse(raw.replace(/^\uFEFF/, ''), {
  columns: true,
  skip_empty_lines: true,
  bom: true,
});

const grouped = new Map();
for (const row of rows) {
  const name = String(row.name ?? '').trim();
  if (!name) throw new Error('Dataset row has no material name');
  if (!grouped.has(name)) grouped.set(name, []);
  grouped.get(name).push(row);
}

const data = [];
for (const [name, observations] of [...grouped.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
  const basisCounts = new Map();
  for (const row of observations) {
    const basis = String(row.strengthBasis ?? '').trim();
    basisCounts.set(basis, (basisCounts.get(basis) ?? 0) + 1);
  }
  const strengthBasis = [...basisCounts.entries()].sort((a, b) =>
    b[1] - a[1] || observations.findIndex((row) => row.strengthBasis === a[0]) - observations.findIndex((row) => row.strengthBasis === b[0]),
  )[0][0];

  const matching = observations.filter((row) => row.strengthBasis === strengthBasis);
  const strengthValues = matching
    .map((row) => Number(row.yieldStrengthMPa))
    .filter(Number.isFinite);
  if (!strengthValues.length) throw new Error(`${name}: no strength value for ${strengthBasis}`);

  const propertyValue = (key) => {
    const values = observations
      .map((row) => Number(row[key]))
      .filter(Number.isFinite);
    if (!values.length) throw new Error(`${name}: no values for ${key}`);
    return median(values);
  };

  const sourceMap = new Map();
  for (const row of observations) {
    for (let index = 1; index <= 2; index += 1) {
      const title = String(row[`source${index}_title`] ?? '').trim();
      if (!title) continue;
      const sourceUrl = url(row[`source${index}_url`]);
      const sourceDoi = doi(row[`source${index}_doi`]);
      const key = sourceDoi ?? sourceUrl ?? title;
      if (!sourceMap.has(key)) {
        sourceMap.set(key, {
          title: title.slice(0, 300),
          ...(sourceUrl ? { url: sourceUrl } : {}),
          ...(sourceDoi ? { doi: sourceDoi } : {}),
          note: cleanNote(row[`source${index}_note`]),
        });
      }
    }
  }
  const sources = [...sourceMap.values()];
  if (!sources.length) throw new Error(`${name}: no sources`);

  const sourceIndexFor = (rowKey) => {
    for (const row of observations) {
      const sourceNo = Number(row[rowKey]);
      if (Number.isInteger(sourceNo) && sourceNo >= 1 && sourceNo <= 2) {
        const title = String(row[`source${sourceNo}_title`] ?? '').trim();
        const sourceUrl = url(row[`source${sourceNo}_url`]);
        const sourceDoi = doi(row[`source${sourceNo}_doi`]);
        const key = sourceDoi ?? sourceUrl ?? title;
        const index = [...sourceMap.keys()].indexOf(key);
        if (index >= 0) return index;
      }
    }
    return 0;
  };

  const representative = matching[0] ?? observations[0];
  const provenance = Object.fromEntries(
    ['yieldStrengthMPa', 'elasticModulusGPa', 'corrosionResistance', 'biocompatibility', 'costTier'].map((key) => [
      key,
      {
        sourceIndex: sourceIndexFor(`${key}_source_no`),
        note: cleanNote(representative[`${key}_note`] || `${key} aggregated from the new full dataset`),
      },
    ]),
  );

  data.push({
    name,
    category: String(observations[0].category).trim(),
    applications: [...new Set(observations.map((row) => String(row.applications).trim()).filter(Boolean))],
    strengthBasis,
    properties: {
      yieldStrengthMPa: median(strengthValues),
      elasticModulusGPa: propertyValue('elasticModulusGPa'),
      corrosionResistance: propertyValue('corrosionResistance'),
      biocompatibility: propertyValue('biocompatibility'),
      costTier: propertyValue('costTier'),
    },
    provenance,
    sources,
    isDemo: false,
  });
}

for (const material of data) {
  for (const key of ['corrosionResistance', 'biocompatibility', 'costTier']) {
    const value = material.properties[key];
    material.properties[key] = Number.isInteger(value) ? value : Math.round(value);
  }
  for (const key of ['yieldStrengthMPa', 'elasticModulusGPa']) {
    material.properties[key] = Number(Number(material.properties[key].toFixed(2)));
  }
}

await mkdir(new URL('../data/', import.meta.url), { recursive: true });
await writeFile(outputPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
console.log(`Imported ${rows.length} observations as ${data.length} materials into server/data/materials.json`);
