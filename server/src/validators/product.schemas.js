import { z } from 'zod';

const objectIdText = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

const grade = z
  .string({ required_error: 'Grade is required', invalid_type_error: 'Grade must be text' })
  .trim()
  .min(1, 'Grade is required')
  .max(60, 'Grade is too long');

const price = z
  .number({ required_error: 'Price is required', invalid_type_error: 'Price must be a number' })
  .finite('Price must be a finite number')
  .min(0.01, 'Price must be at least 0.01')
  .max(100000000, 'Price is too large')
  .multipleOf(0.01, 'Price can have at most 2 decimal places');

const unit = z
  .string({ required_error: 'Unit is required', invalid_type_error: 'Unit must be text' })
  .trim()
  .min(1, 'Unit is required')
  .max(30, 'Unit is too long');

const stock = z
  .number({ invalid_type_error: 'Stock must be a number' })
  .int('Stock must be a whole number')
  .min(0, 'Stock cannot be negative')
  .max(1000000, 'Stock is too large')
  .default(0);

// supplierId is never accepted from the client: it comes from the logged-in supplier
export const createProductSchema = z.object({ materialId: objectIdText, grade, price, unit, stock }).strict();

// The material of an existing listing cannot be changed. Delete and create a new one instead.
export const updateProductSchema = z.object({ grade, price, unit, stock }).strict();

export const listProductsQuery = z
  .object({
    materialId: objectIdText,
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20),
  })
  .strict();
