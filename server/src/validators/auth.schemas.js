import { z } from 'zod';

const email = z
  .string({ required_error: 'Email is required', invalid_type_error: 'Email must be text' })
  .trim()
  .toLowerCase()
  .email('Email is invalid')
  .max(254, 'Email is too long');

// bcrypt only uses the first 72 bytes, so longer passwords are refused instead of silently cut
const withinBcryptLimit = (value) => Buffer.byteLength(value, 'utf8') <= 72;

const newPassword = z
  .string({ required_error: 'Password is required', invalid_type_error: 'Password must be text' })
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Za-z]/, 'Password must contain a letter')
  .regex(/[0-9]/, 'Password must contain a digit')
  .refine(withinBcryptLimit, 'Password is too long (max 72 bytes)'); // refine last: it returns a type without .regex

// .strict() rejects unknown keys, which blocks mass assignment (e.g. sending "status" or "role: admin")
export const registerSchema = z
  .object({
    name: z
      .string({ required_error: 'Name is required', invalid_type_error: 'Name must be text' })
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(80, 'Name is too long'),
    email,
    password: newPassword,
    role: z.enum(['engineer', 'supplier'], {
      errorMap: () => ({ message: 'Role must be engineer or supplier' }),
    }),
  })
  .strict();

export const loginSchema = z
  .object({
    email,
    password: z
      .string({ required_error: 'Password is required', invalid_type_error: 'Password must be text' })
      .min(1, 'Password is required')
      .refine(withinBcryptLimit, 'Password is too long'),
  })
  .strict();
