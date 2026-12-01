import { env } from '../config/env.js';
import { HttpError } from '../utils/httpError.js';

export function notFound(req, res) {
  res.status(404).json({
    success: false,
    error: { code: 'NOT_FOUND', message: `Route ${req.method} ${req.originalUrl} not found` },
  });
}

// Express recognises an error handler by its 4 parameters, so keep `next`.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  let status = err.status || err.statusCode || 500;
  let code = err instanceof HttpError ? err.code : undefined;
  let message = err.message;
  let details = err.details;

  if (err.name === 'ValidationError' && err.errors) {
    // Mongoose rules (provenance, url/doi, ranges) that Zod cannot express
    status = 400;
    code = 'VALIDATION_ERROR';
    details = Object.entries(err.errors).map(([field, problem]) => ({ field, message: problem.message }));
    message = details[0]?.message || 'Invalid input';
  } else if (err.name === 'CastError') {
    status = 400;
    code = 'VALIDATION_ERROR';
    message = 'Invalid identifier';
  } else if (err.code === 11000) {
    status = 409;
    code = 'CONFLICT';
    message = 'Duplicate value';
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    code = 'VALIDATION_ERROR';
    message = 'Request body is not valid JSON';
  } else if (err.type === 'entity.too.large') {
    status = 413;
    code = 'PAYLOAD_TOO_LARGE';
    message = 'Request body is too large';
  }

  if (!code) code = status >= 500 ? 'INTERNAL_ERROR' : 'ERROR';
  if (status >= 500) console.error(err);

  const hideDetails = status >= 500 && env.NODE_ENV === 'production';
  res.status(status).json({
    success: false,
    error: {
      code,
      message: hideDetails ? 'Something went wrong' : message,
      ...(details ? { details } : {}),
    },
  });
}
