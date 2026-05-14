const accountService = require('../services/account.service');

/**
 * GET /api/account/export
 * Export all user data as JSON.
 */
async function exportData(req, res, next) {
  try {
    const data = await accountService.exportUserData(req.user.id);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/account
 * Delete user account and all associated data.
 */
async function deleteAccount(req, res, next) {
  try {
    await accountService.deleteAccount(req.user.id);
    // Destroy the session
    req.session.destroy((err) => {
      if (err) {
        const logger = require('../utils/logger');
        logger.error('Failed to destroy session after account deletion:', err);
      }
    });
    res.json({ success: true, message: 'Account deleted successfully.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { exportData, deleteAccount };
