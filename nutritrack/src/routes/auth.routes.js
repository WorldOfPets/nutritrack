const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { requireAuth } = require('../middleware/requireAuth');

// Initiate Yandex OAuth
router.get('/yandex', authController.initiateOAuth);

// Yandex OAuth callback
router.get('/yandex/callback', authController.handleCallback);

// Logout
router.post('/logout', requireAuth, authController.logout);

module.exports = router;
