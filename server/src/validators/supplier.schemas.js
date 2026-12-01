import { z } from 'zod';

// No "verified" here on purpose: .strict() rejects it, so only an admin can verify
export const profileSchema = z
  .object({
    company: z
      .string({ required_error: 'Company name is required', invalid_type_error: 'Company name must be text' })
      .trim()
      .min(2, 'Company name must be at least 2 characters')
      .max(120, 'Company name is too long'),
  })
  .strict();
