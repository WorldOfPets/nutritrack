const logger = require('./logger');

/**
 * Custom application error with HTTP status code.
 */
class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * 400 Bad Request — validation errors.
 */
class ValidationError extends AppError {
  constructor(message = 'Validation failed') {
    super(message, 400);
  }
}

/**
 * 401 Unauthorized — not authenticated.
 */
class UnauthorizedError extends AppError {
  constructor(message = 'Authentication required') {
    super(message, 401);
  }
}

/**
 * 404 Not Found.
 */
class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(message, 404);
  }
}

/**
 * 429 Too Many Requests.
 */
class RateLimitError extends AppError {
  constructor(message = 'Too many requests, please try again later') {
    super(message, 429);
  }
}

/**
 * Global Express error handler middleware.
 * Must be registered after all routes.
 */
function errorHandler(err, req, res, _next) {
  // Log the error
  if (err instanceof AppError) {
    logger.warn(`${err.statusCode} - ${err.message}`, {
      path: req.originalUrl,
      method: req.method,
      stack: err.isOperational ? undefined : err.stack,
    });
  } else {
    logger.error(`Unhandled error: ${err.message}`, {
      path: req.originalUrl,
      method: req.method,
      stack: err.stack,
    });
  }

  // Multer file size error
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({
      error: 'File too large. Maximum size is 5MB.',
    });
  }

  // Multer unexpected field error
  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    return res.status(400).json({
      error: 'Unexpected file field',
    });
  }

  const statusCode = err.statusCode || 500;
  const message = err.isOperational ? err.message : 'Internal server error';

  // API route — return JSON
  if (req.originalUrl.startsWith('/api/')) {
    return res.status(statusCode).json({ error: message });
  }

  // Page route — render error page
  res.status(statusCode).render('pages/error', {
    title: `Error ${statusCode}`,
    message,
    statusCode,
    user: req.user || null,
    csrfToken: req.session?.csrfToken || '',
  });
}

module.exports = {
  AppError,
  ValidationError,
  UnauthorizedError,
  NotFoundError,
  RateLimitError,
  errorHandler,
};
