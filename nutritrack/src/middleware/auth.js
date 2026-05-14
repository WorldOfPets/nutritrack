const { getDb } = require('../config/database');
const schema = require('../db/schema');
const { eq } = require('drizzle-orm');

/**
 * Middleware that populates req.user from the session.
 * If the session has a userId, it fetches the user from the database.
 * Does NOT block unauthenticated users.
 */
async function populateUser(req, res, next) {
  if (req.session && req.session.userId) {
    try {
      const db = getDb();
      const result = await db.select().from(schema.users)
        .where(eq(schema.users.id, req.session.userId))
        .limit(1);

      if (result.length > 0) {
        req.user = result[0];
      } else {
        // User not found — clear session
        delete req.session.userId;
      }
    } catch (err) {
      // Log but don't block the request
      req.user = null;
    }
  }
  next();
}

module.exports = { populateUser };
