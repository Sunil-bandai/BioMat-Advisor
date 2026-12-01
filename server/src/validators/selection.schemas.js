import { z } from 'zod';
import { APPLICATIONS, PROPERTY_KEYS, STRENGTH_BASES } from '../models/Material.js';

const weight = z
  .number({ required_error: 'Every weight is required', invalid_type_error: 'Weights must be numbers' })
  .min(0, 'Weights cannot be negative')
  .max(100, 'Weights must be at most 100');

const weights = z
  .object(Object.fromEntries(PROPERTY_KEYS.map((key) => [key, weight])))
  .strict()
  .refine((w) => Object.values(w).some((v) => v > 0), 'At least one weight must be greater than zero');

// .strict() everywhere: userId, isDemo or any other extra field is rejected (mass assignment)
export const createSelectionSchema = z
  .object({
    application: z.enum(APPLICATIONS, { errorMap: () => ({ message: 'Unknown application' }) }),
    weights,
    constraints: z
      .object({ minYieldStrengthMPa: z.number().min(0).max(5000).optional() })
      .strict()
      .default({}),
    strengthBasisFilter: z.enum(STRENGTH_BASES, { errorMap: () => ({ message: 'Unknown strength basis' }) }).optional(),
    includeDemo: z.boolean().default(false), // admin only, checked in the controller
  })
  .strict();

export const listSelectionsQuery = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(10),
  })
  .strict();
