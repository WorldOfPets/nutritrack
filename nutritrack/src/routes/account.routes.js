const express = require('express');
const router = express.Router();
const accountController = require('../controllers/account.controller');
const { requireAuth } = require('../middleware/requireAuth');

// Export all user data (GDPR)
router.get('/export', requireAuth, accountController.exportData);

// Delete account and all associated data (GDPR)
router.delete('/', requireAuth, accountController.deleteAccount);

module.exports = router;
