const crypto = require('crypto');
const logger = require('../utils/logger');

/**
 * CSRF Protection Middleware for NutriTrack.
 *
 * Strategy: Double-submit cookie pattern.
 * - A random CSRF token is generated per session and stored in req.session.csrfToken
 * - The token is exposed via GET /api/csrf-token
 * - All mutating requests (POST, PUT, DELETE) must include the token in:
 *   - X-CSRF-Token header (for AJAX/API calls), OR
 *   - _csrf body field (for HTML forms)
 * - The provided token is compared to the session-stored token
 */

const CSRF_HEADER = 'x-csrf-token';
const CSRF_BODY_FIELD = '_csrf';

/**
 * Ensure a CSRF token exists in the session.
 * Call this after session middleware is initialized.
 */
function ensureCsrfToken(req, res, next) {
  if (!req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(32).toString('hex');
  }
  next();
}

/**
 * CSRF protection middleware for mutating requests.
 * Skipped for GET, HEAD, OPTIONS requests.
 */
function csrfProtection(req, res, next) {
  // Skip non-mutating methods
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }

  const sessionToken = req.session.csrfToken;
  if (!sessionToken) {
    logger.warn('CSRF check failed: no session token', {
      ip: req.ip,
      method: req.method,
      path: req.originalUrl,
    });
    return res.status(403).json({ error: 'CSRF token missing from session. Please refresh the page.' });
  }

  // Check header first (for AJAX/API), then body field (for forms)
  const providedToken = req.headers[CSRF_HEADER] || req.body[CSRF_BODY_FIELD];

  if (!providedToken) {
    logger.warn('CSRF check failed: token not provided', {
      ip: req.ip,
      method: req.method,
      path: req.originalUrl,
    });
    return res.status(403).json({ error: 'CSRF token is required. Please refresh the page and try again.' });
  }

  // Timing-safe comparison
  const sessionBuffer = Buffer.from(sessionToken);
  const providedBuffer = Buffer.from(providedToken);

  if (sessionBuffer.length !== providedBuffer.length) {
    return res.status(403).json({ error: 'Invalid CSRF token.' });
  }

  if (!crypto.timingSafeEqual(sessionBuffer, providedBuffer)) {
    logger.warn('CSRF check failed: token mismatch', {
      ip: req.ip,
      method: req.method,
      path: req.originalUrl,
    });
    return res.status(403).json({ error: 'Invalid CSRF token.' });
  }

  next();
}

module.exports = { ensureCsrfToken, csrfProtection };
