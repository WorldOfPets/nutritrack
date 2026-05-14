const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/requireAuth');
const friendsService = require('../services/friends.service');

// Helper to inject CSRF token into all view renders
function renderWithCsrf(req, res, view, options = {}) {
  res.render(view, {
    ...options,
    csrfToken: req.session.csrfToken || '',
  });
}

// Landing page — if authenticated, redirect to dashboard
router.get('/', (req, res) => {
  if (req.user) {
    return res.redirect('/dashboard');
  }
  renderWithCsrf(req, res, 'pages/index', {
    title: 'NutriTrack — Контролируй своё питание',
    user: null,
  });
});

// Login page
router.get('/login', (req, res) => {
  if (req.user) {
    return res.redirect('/dashboard');
  }
  renderWithCsrf(req, res, 'pages/login', {
    title: 'Войти — NutriTrack',
    user: null,
  });
});

// Dashboard (protected)
router.get('/dashboard', requireAuth, (req, res) => {
  renderWithCsrf(req, res, 'pages/dashboard', {
    title: 'Дашборд — NutriTrack',
    user: req.user,
  });
});

// Calendar (protected)
router.get('/calendar', requireAuth, (req, res) => {
  renderWithCsrf(req, res, 'pages/calendar', {
    title: 'Календарь — NutriTrack',
    user: req.user,
  });
});

// Single day detail (protected)
router.get('/calendar/:date', requireAuth, (req, res) => {
  renderWithCsrf(req, res, 'pages/day', {
    title: `Дневник — ${req.params.date}`,
    user: req.user,
    date: req.params.date,
  });
});

// Profile settings (protected)
router.get('/profile', requireAuth, (req, res) => {
  renderWithCsrf(req, res, 'pages/profile', {
    title: 'Профиль — NutriTrack',
    user: req.user,
  });
});

// Friends (protected)
router.get('/friends', requireAuth, (req, res) => {
  renderWithCsrf(req, res, 'pages/friends', {
    title: 'Друзья — NutriTrack',
    user: req.user,
  });
});

// Public profile (no auth required)
router.get('/profile/:username', async (req, res, next) => {
  try {
    const profile = await friendsService.getPublicProfile(
      req.params.username,
      req.user?.id || null
    );
    if (!profile) {
      return res.status(404).render('pages/error', {
        title: '404 — Пользователь не найден',
        message: 'Пользователь с таким именем не найден.',
        statusCode: 404,
        user: req.user || null,
        csrfToken: req.session?.csrfToken || '',
        layout: 'layouts/main',
      });
    }

    // Check friendship status if viewer is authenticated
    let friendshipStatus = null;
    let friendshipId = null;
    let pendingFromViewer = false;
    if (req.user && profile.id && req.user.id !== profile.id) {
      const status = await friendsService.checkFriendship(req.user.id, profile.id);
      if (status) {
        friendshipStatus = status;
        // Find the friendship ID for UI actions
        const { getDb } = require('../config/database');
        const schema = require('../db/schema');
        const { eq, and, or } = require('drizzle-orm');
        const db = getDb();
        const rels = await db.select({ id: schema.friends.id, requesterId: schema.friends.requesterId })
          .from(schema.friends)
          .where(or(
            and(eq(schema.friends.requesterId, req.user.id), eq(schema.friends.targetId, profile.id)),
            and(eq(schema.friends.requesterId, profile.id), eq(schema.friends.targetId, req.user.id))
          ))
          .limit(1);
        if (rels.length > 0) {
          friendshipId = rels[0].id;
          pendingFromViewer = rels[0].requesterId === req.user.id;
        }
      }
    }

    renderWithCsrf(req, res, 'pages/public-profile', {
      title: `${profile.name} — NutriTrack`,
      user: req.user || null,
      profile,
      friendshipStatus,
      friendshipId,
      pendingFromViewer,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
