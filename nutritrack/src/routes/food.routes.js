const express = require('express');
const router = express.Router();
const foodController = require('../controllers/food.controller');
const { requireAuth } = require('../middleware/requireAuth');
const upload = require('../middleware/upload');
const { analyzeLimiter } = require('../middleware/rateLimit');

// Analyze food photo (protected, rate limited)
router.post('/analyze', requireAuth, analyzeLimiter, upload.single('photo'), foodController.analyze);

module.exports = router;
