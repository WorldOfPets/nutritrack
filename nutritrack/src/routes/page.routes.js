const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/requireAuth');
const friendsService = require('../services/friends.service');

// Landing page — if authenticated, redirect to dashboard
router.get('/', (req, res) => {
  if (req.user) {
    return res.redirect('/dashboard');
  }
  res.render('pages/index', {
    title: 'NutriTrack — Контролируй своё питание',
    user: null,
  });
});

// Login page
router.get('/login', (req, res) => {
  if (req.user) {
    return res.redirect('/dashboard');
  }
  res.render('pages/login', {
    title: 'Войти — NutriTrack',
    user: null,
  });
});

// Dashboard (protected)
router.get('/dashboard', requireAuth, (req, res) => {
  res.render('pages/dashboard', {
    title: 'Дашборд — NutriTrack',
    user: req.user,
  });
});

// Calendar (protected)
router.get('/calendar', requireAuth, (req, res) => {
  res.render('pages/calendar', {
    title: 'Календарь — NutriTrack',
    user: req.user,
  });
});

// Single day detail (protected)
router.get('/calendar/:date', requireAuth, (req, res) => {
  res.render('pages/day', {
    title: `Дневник — ${req.params.date}`,
    user: req.user,
    date: req.params.date,
  });
});

// Profile settings (protected)
router.get('/profile', requireAuth, (req, res) => {
  res.render('pages/profile', {
    title: 'Профиль — NutriTrack',
    user: req.user,
  });
});

// Friends (protected)
router.get('/friends', requireAuth, (req, res) => {
  res.render('pages/friends', {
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
        layout: 'layouts/main',
      });
    }
    res.render('pages/public-profile', {
      title: `${profile.name} — NutriTrack`,
      user: req.user || null,
      profile,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
