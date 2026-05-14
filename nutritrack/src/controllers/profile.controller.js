const profileService = require('../services/profile.service');

/**
 * GET /api/profile
 * Return user profile with calculated nutritional norms.
 */
async function get(req, res, next) {
  try {
    const profile = await profileService.getProfile(req.user.id);
    res.json(profile);
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/profile
 * Update user profile parameters and return updated profile with norms.
 */
async function update(req, res, next) {
  try {
    const profile = await profileService.updateProfile(req.user.id, req.validatedData);
    res.json({ success: true, ...profile });
  } catch (err) {
    next(err);
  }
}

module.exports = { get, update };
