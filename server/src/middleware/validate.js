import { HttpError } from '../utils/httpError.js';

// source: 'body' (default), 'query' or 'params'.
// Cleaned data goes to req.valid[source]. Only req.body is overwritten, because
// req.query is read-only in Express 5.
export const validate =
  (schema, source = 'body') =>
  (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return next(new HttpError(400, 'VALIDATION_ERROR', details[0]?.message || 'Invalid input', details));
    }
    req.valid = req.valid || {};
    req.valid[source] = result.data;
    if (source === 'body') req.body = result.data;
    next();
  };
