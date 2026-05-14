const express = require('express');
const router = express.Router();

// Import route modules
const authRoutes = require('./auth.routes');
const foodRoutes = require('./food.routes');
const logRoutes = require('./log.routes');
const profileRoutes = require('./profile.routes');
const friendsRoutes = require('./friends.routes');
const accountRoutes = require('./account.routes');
const exerciseRoutes = require('./exercise.routes');
const pageRoutes = require('./page.routes');

// CSRF token endpoint (GET only, no CSRF needed)
router.get('/api/csrf-token', (req, res) => {
  res.json({ csrfToken: req.session.csrfToken || null });
});

// Mount routes
router.use('/', pageRoutes);
router.use('/auth', authRoutes);
router.use('/api/food', foodRoutes);
router.use('/api/log', logRoutes);
router.use('/api/profile', profileRoutes);
router.use('/api/friends', friendsRoutes);
router.use('/api/account', accountRoutes);
router.use('/api/exercise', exerciseRoutes);

module.exports = router;
