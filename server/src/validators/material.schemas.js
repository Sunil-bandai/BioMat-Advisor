import { z } from 'zod';
import { APPLICATIONS, CATEGORIES, PROPERTY_KEYS, STRENGTH_BASES } from '../models/Material.js';

const num = (label, min, max) =>
  z
    .number({ required_error: `${label} is required`, invalid_type_error: `${label} must be a number` })
    .min(min, `${label} must be at least ${min}`)
    .max(max, `${label} must be at most ${max}`);
const whole = (label, min, max) => num(label, min, max).int(`${label} must be a whole number`);

// Forms send "" for an empty optional box. Treat that as "not provided".
const optionalText = (schema) => z.preprocess((v) => (v === '' ? undefined : v), schema.optional());

const properties = z
  .object({
    yieldStrengthMPa: num('Strength (MPa)', 1, 5000),
    elasticModulusGPa: num('Elastic modulus (GPa)', 0.01, 1000),
    corrosionResistance: whole('Corrosion resistance', 1, 10),
    biocompatibility: whole('Biocompatibility', 1, 10),
    costTier: whole('Cost tier', 1, 5),
  })
  .strict();

const provenanceEntry = z
  .object({
    sourceIndex: z.number({ invalid_type_error: 'Source must be chosen' }).int().min(0),
    note: z.string().trim().max(300, 'Provenance note is too long').default(''),
  })
  .strict();

const provenance = z
  .object(Object.fromEntries(PROPERTY_KEYS.map((key) => [key, provenanceEntry])))
  .strict();

const source = z
  .object({
    title: z.string().trim().min(1, 'Source title is required').max(300, 'Source title is too long'),
    url: optionalText(z.string().trim().max(500).regex(/^https?:\/\/\S+$/, 'url must start with http:// or https://')),
    doi: optionalText(z.string().trim().max(200).regex(/^10\.\d{4,9}\/\S+$/, 'doi must look like 10.1234/abcd')),
    note: z.string().trim().max(300, 'Source note is too long').default(''),
  })
  .strict();

// No isDemo here on purpose: .strict() rejects it, so demo data can only come from the seed scripts.
export const materialSchema = z
  .object({
    name: z.string({ required_error: 'Name is required' }).trim().min(2, 'Name must be at least 2 characters').max(80, 'Name is too long'),
    category: z.enum(CATEGORIES, { errorMap: () => ({ message: 'Unknown category' }) }),
    applications: z
      .array(z.enum(APPLICATIONS, { errorMap: () => ({ message: 'Unknown application' }) }))
      .min(1, 'Choose at least one application')
      .refine((list) => new Set(list).size === list.length, 'Applications must not repeat'),
    strengthBasis: z.enum(STRENGTH_BASES, { errorMap: () => ({ message: 'Unknown strength basis' }) }),
    properties,
    provenance,
    sources: z.array(source).min(1, 'At least one source is required').max(20, 'Too many sources'),
  })
  .strict();

export const listMaterialsQuery = z
  .object({
    category: z.enum(CATEGORIES).optional(),
    application: z.enum(APPLICATIONS).optional(),
    q: z.string().trim().max(80).optional(),
    includeDemo: z.enum(['true', 'false']).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  })
  .strict();

// ids=a,b,c  ->  ['a','b','c'] (lowercased), then validated as 2 to 4 unique ObjectIds
export const compareMaterialsQuery = z
  .object({
    ids: z
      .string({ required_error: 'ids is required', invalid_type_error: 'ids must be a comma-separated list' })
      .max(200, 'ids is too long')
      .transform((text) => text.split(',').map((part) => part.trim().toLowerCase()))
      .pipe(
        z
          .array(z.string().regex(/^[0-9a-f]{24}$/, 'Invalid id'))
          .min(2, 'Choose at least 2 materials')
          .max(4, 'Compare at most 4 materials')
          .refine((list) => new Set(list).size === list.length, 'Materials must not repeat'),
      ),
  })
  .strict();
