import { readFile } from 'node:fs/promises';
import { Material, PROPERTY_KEYS } from '../../src/models/Material.js';

const TOP_KEYS = new Set(['name', 'category', 'applications', 'strengthBasis', 'properties', 'provenance', 'sources', 'isDemo']);
const SOURCE_KEYS = new Set(['title', 'url', 'doi', 'note']);
const PROPERTY_SET = new Set(PROPERTY_KEYS);

function unknownKeys(obj, allowed, label) {
  if (obj === null || typeof obj !== 'object' || Array.isArray(obj)) return [];
  return Object.keys(obj)
    .filter((key) => !allowed.has(key))
    .map((key) => `${label}: unknown field "${key}" (typo?)`);
}

// Reads a data file, checks every entry, and returns clean documents plus ALL problems found.
export async function loadAndValidate(fileName, { demo }) {
  let list;
  try {
    const raw = await readFile(new URL(`../../data/${fileName}`, import.meta.url), 'utf8');
    list = JSON.parse(raw);
  } catch (err) {
    return { docs: [], errors: [`Cannot read data/${fileName}: ${err.message}`], total: 0 };
  }
  if (!Array.isArray(list)) {
    return { docs: [], errors: [`data/${fileName} must contain a JSON array`], total: 0 };
  }

  const errors = [];
  const docs = [];
  const seenNames = new Set();

  for (const [i, entry] of list.entries()) {
    const label = `#${i + 1} ${entry?.name ?? '(no name)'}`;
    const before = errors.length;

    errors.push(...unknownKeys(entry, TOP_KEYS, label));
    errors.push(...unknownKeys(entry?.properties, PROPERTY_SET, `${label} properties`));
    errors.push(...unknownKeys(entry?.provenance, PROPERTY_SET, `${label} provenance`));
    if (Array.isArray(entry?.sources)) {
      entry.sources.forEach((s, j) => errors.push(...unknownKeys(s, SOURCE_KEYS, `${label} sources[${j}]`)));
    }

    if (demo !== (entry?.isDemo === true)) {
      errors.push(`${label}: isDemo must be ${demo} in ${fileName}`);
    }

    const nameKey = String(entry?.name ?? '').trim().toLowerCase();
    if (nameKey && seenNames.has(nameKey)) errors.push(`${label}: duplicate name`);
    seenNames.add(nameKey);

    let doc = null;
    try {
      doc = new Material(entry);
      await doc.validate();
    } catch (err) {
      doc = null;
      if (err.errors) {
        for (const [path, problem] of Object.entries(err.errors)) {
          errors.push(`${label}: ${path}: ${problem.message}`);
        }
      } else {
        errors.push(`${label}: ${err.message}`);
      }
    }

    if (doc && errors.length === before) {
      const plain = doc.toObject();
      delete plain._id;
      delete plain.__v;
      docs.push(plain);
    }
  }

  return { docs, errors, total: list.length };
}
