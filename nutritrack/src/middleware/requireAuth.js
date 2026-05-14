const { UnauthorizedError } = require('../utils/errors');

/**
 * Middleware that requires authentication.
 * Redirects to login page for page requests.
 * Returns 401 JSON for API requests.
 */
function requireAuth(req, res, next) {
  if (!req.user) {
    if (req.originalUrl.startsWith('/api/')) {
      return next(new UnauthorizedError('Authentication required'));
    }
    // Redirect to login page
    return res.redirect('/login');
  }
  next();
}

module.exports = { requireAuth };
