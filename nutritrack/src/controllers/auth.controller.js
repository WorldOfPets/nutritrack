const config = require('../config/index');
const authService = require('../services/auth.service');

/**
 * GET /auth/yandex
 * Redirect user to Yandex OAuth authorization page.
 */
async function initiateOAuth(req, res, next) {
  try {
    const authUrl = authService.getAuthorizationUrl();
    res.redirect(authUrl);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /auth/yandex/callback
 * Handle Yandex OAuth callback: exchange code, fetch user info, create session.
 */
async function handleCallback(req, res, next) {
  try {
    const { code } = req.query;

    if (!code) {
      return res.status(400).render('pages/error', {
        title: 'Ошибка авторизации',
        message: 'Authorization code is missing.',
        statusCode: 400,
        user: null,
        csrfToken: req.session?.csrfToken || '',
      });
    }

    // Exchange code for access token
    const tokenData = await authService.exchangeCode(code);

    // Fetch user info from Yandex
    const yandexUser = await authService.getUserInfo(tokenData.access_token);

    // Find or create user in database
    const user = await authService.findOrCreateUser(yandexUser);

    // Set user ID in session
    req.session.userId = user.id;

    // Save session explicitly then redirect
    req.session.save((err) => {
      if (err) {
        return next(err);
      }
      res.redirect('/dashboard');
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /auth/logout
 * Destroy session and redirect to landing page.
 */
async function logout(req, res, next) {
  try {
    req.session.destroy((err) => {
      if (err) return next(err);
      res.clearCookie('nutritrack.sid');
      res.redirect('/');
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { initiateOAuth, handleCallback, logout };
