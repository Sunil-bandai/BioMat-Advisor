import { z } from 'zod';

export const listUsersQuery = z
  .object({
    role: z.enum(['engineer', 'supplier', 'admin']).optional(),
    status: z.enum(['active', 'blocked']).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  })
  .strict();

export const setStatusSchema = z
  .object({ status: z.enum(['active', 'blocked'], { errorMap: () => ({ message: 'Status must be active or blocked' }) }) })
  .strict();

export const listSuppliersQuery = z
  .object({
    verified: z.enum(['true', 'false']).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  })
  .strict();

export const setVerificationSchema = z
  .object({ verified: z.boolean({ invalid_type_error: 'verified must be true or false', required_error: 'verified is required' }) })
  .strict();

export const listAuditQuery = z
  .object({
    action: z.string().regex(/^[A-Z_]{3,40}$/, 'Invalid action').optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(25),
  })
  .strict();
