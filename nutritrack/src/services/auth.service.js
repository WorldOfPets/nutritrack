const axios = require('axios');
const config = require('../config/index');
const { getDb, persistDatabase } = require('../config/database');
const schema = require('../db/schema');
const { eq } = require('drizzle-orm');
const logger = require('../utils/logger');

/**
 * Get the Yandex OAuth authorization URL.
 */
function getAuthorizationUrl() {
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: config.yandex.clientId,
    redirect_uri: config.yandex.redirectUri,
    scope: config.yandex.scope,
  });
  return `${config.yandex.authUrl}?${params.toString()}`;
}

/**
 * Exchange authorization code for access token.
 * @param {string} code - Authorization code from Yandex
 * @returns {Promise<object>} Token response
 */
async function exchangeCode(code) {
  try {
    const params = new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      client_id: config.yandex.clientId,
      client_secret: config.yandex.clientSecret,
    });

    const response = await axios.post(config.yandex.tokenUrl, params.toString(), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });

    return response.data; // { access_token, expires_in, token_type }
  } catch (err) {
    logger.error('Yandex token exchange failed', {
      status: err.response?.status,
      message: err.response?.data?.error_description || err.message,
    });
    throw new Error('Failed to exchange authorization code');
  }
}

/**
 * Fetch user info from Yandex.
 * @param {string} accessToken
 * @returns {Promise<object>} User profile from Yandex
 */
async function getUserInfo(accessToken) {
  try {
    const response = await axios.get(config.yandex.userInfoUrl, {
      params: { format: 'json' },
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    return response.data; // { id, login, default_email, real_name, default_avatar_id, ... }
  } catch (err) {
    logger.error('Yandex user info fetch failed', {
      status: err.response?.status,
      message: err.message,
    });
    throw new Error('Failed to fetch user info from Yandex');
  }
}

/**
 * Find or create a user in the database from Yandex profile data.
 * @param {object} yandexUser - User info from Yandex
 * @returns {Promise<object>} Database user record
 */
async function findOrCreateUser(yandexUser) {
  const db = getDb();
  const now = new Date().toISOString();

  // Build avatar URL from Yandex avatar ID
  const avatarUrl = yandexUser.default_avatar_id
    ? `https://avatars.yandex.net/get-yapic/${yandexUser.default_avatar_id}/islands-200`
    : null;

  // Try to find existing user
  const existing = await db.select()
    .from(schema.users)
    .where(eq(schema.users.yandexUid, String(yandexUser.id)))
    .limit(1);

  if (existing.length > 0) {
    // Update existing user's profile fields
    const user = existing[0];
    const updates = { updatedAt: now };

    if (yandexUser.default_email) updates.email = yandexUser.default_email;
    if (yandexUser.real_name) updates.name = yandexUser.real_name;
    if (avatarUrl) updates.avatarUrl = avatarUrl;

    await db.update(schema.users)
      .set(updates)
      .where(eq(schema.users.id, user.id));

    persistDatabase();
    return { ...user, ...updates };
  }

  // Create new user
  const newUser = {
    yandexUid: String(yandexUser.id),
    email: yandexUser.default_email || '',
    name: yandexUser.real_name || yandexUser.login || 'User',
    avatarUrl,
    gender: null,
    weightKg: null,
    heightCm: null,
    birthYear: null,
    activityFactor: 1.2,
    deficitPercent: 15,
    privacySetting: 'public',
    createdAt: now,
    updatedAt: now,
  };

  const result = await db.insert(schema.users).values(newUser).returning();
  persistDatabase();

  logger.info(`New user created: ${newUser.name} (yandex_uid: ${newUser.yandexUid})`);
  return result[0];
}

module.exports = { getAuthorizationUrl, exchangeCode, getUserInfo, findOrCreateUser };
