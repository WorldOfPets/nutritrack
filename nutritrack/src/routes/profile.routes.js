const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profile.controller');
const { requireAuth } = require('../middleware/requireAuth');
const { validate } = require('../middleware/validate');
const { profileUpdateSchema } = require('../validators/profile.schema');

// Get current user profile with calculated norms
router.get('/', requireAuth, profileController.get);

// Update user profile
router.put('/', requireAuth, validate(profileUpdateSchema), profileController.update);

module.exports = router;
