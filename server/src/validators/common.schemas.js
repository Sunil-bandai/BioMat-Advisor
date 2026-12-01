import { z } from 'zod';

export const idParams = z
  .object({ id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id') })
  .strict();
