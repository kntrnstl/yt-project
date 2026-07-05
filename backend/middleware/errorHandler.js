// middleware/errorHandler.js
//
// A single place that turns any thrown error into a consistent JSON response.
// Instead of every controller writing its own try/catch + res.status(...).json(...),
// controllers just `throw` (or call `next(err)`), and this middleware formats it.

/**
 * A small custom error class so we can attach an HTTP status code to errors
 * we throw intentionally (e.g. "invalid URL" -> 400), while unexpected errors
 * (e.g. a bug) default to 500.
 */
export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true; // "operational" = expected error, not a crash bug
  }
}

// Express recognizes error-handling middleware by its 4 arguments (err, req, res, next).
// This MUST be registered last, after all routes, in server.js.
export function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const message = err.isOperational ? err.message : 'Something went wrong on the server.';

  // Always log the full error server-side for debugging, even if we hide
  // details from the client for unexpected (non-operational) errors.
  console.error(`[Error] ${req.method} ${req.originalUrl} ->`, err);

  res.status(statusCode).json({
    success: false,
    error: message,
  });
}

// Wraps an async controller so we don't need try/catch in every single one.
// Any rejected promise gets forwarded to next(err) -> errorHandler above.
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
