const session = require('express-session');
const config = require('./index');
const { getDb } = require('./database');
const logger = require('../utils/logger');

/**
 * SQLite session store for express-session.
 * Stores session data directly in the SQLite database.
 *
 * IMPORTANT: sql.js prepared statements require calling step() BEFORE get().
 * See: https://github.com/sql-js/sql.js
 */
class SqliteSessionStore extends session.Store {
  constructor(options = {}) {
    super(options);
    this.ttl = options.ttl || 86400; // 1 day default
  }

  get(sid, callback) {
    try {
      const db = getDb().__sqliteDb;
      const stmt = db.prepare('SELECT sess FROM sessions WHERE sid = ? AND expired_at > ?');
      stmt.bind([sid, Date.now()]);
      // step() MUST be called before get() in sql.js
      if (stmt.step()) {
        const row = stmt.get(); // returns array, row[0] = sess value
        const data = JSON.parse(row[0]);
        logger.debug(`Session GET success: ${sid.substring(0,8)}... userId=${data.userId}`);
        stmt.free();
        callback(null, data);
      } else {
        logger.debug(`Session GET miss: ${sid.substring(0,8)}...`);
        stmt.free();
        callback(null, null);
      }
    } catch (err) {
      logger.error(`Session GET error for ${sid.substring(0,8)}...:`, err);
      callback(err);
    }
  }

  set(sid, sessionData, callback) {
    try {
      const db = getDb().__sqliteDb;
      const sess = JSON.stringify(sessionData);
      const expiredAt = Date.now() + (this.ttl * 1000);

      // Use db.run() for DML — simpler than bind+step+free
      db.run(
        'INSERT OR REPLACE INTO sessions (sid, sess, expired_at) VALUES (?, ?, ?)',
        [sid, sess, expiredAt]
      );
      logger.debug(`Session SET success: ${sid.substring(0,8)}... userId=${sessionData.userId}`);
      callback(null);
    } catch (err) {
      logger.error(`Session SET error for ${sid.substring(0,8)}...:`, err);
      callback(err);
    }
  }

  destroy(sid, callback) {
    try {
      const db = getDb().__sqliteDb;
      db.run('DELETE FROM sessions WHERE sid = ?', [sid]);
      callback(null);
    } catch (err) {
      callback(err);
    }
  }

  touch(sid, sessionData, callback) {
    // Update expiry
    this.set(sid, sessionData, callback);
  }
}

/**
 * Create the express-session middleware with SQLite store.
 */
function createSessionMiddleware() {
  // Ensure sessions table exists
  const db = getDb().__sqliteDb;
  db.run(`
    CREATE TABLE IF NOT EXISTS sessions (
      sid TEXT PRIMARY KEY,
      sess TEXT NOT NULL,
      expired_at INTEGER NOT NULL
    )
  `);

  return session({
    store: new SqliteSessionStore({ ttl: 7 * 86400 }), // 7 days
    secret: config.session.secret,
    resave: true,
    saveUninitialized: true,
    cookie: {
      httpOnly: true,
      secure: config.isProduction,
      sameSite: 'lax',
      maxAge: config.session.maxAge,
    },
    name: 'nutritrack.sid',
  });
}

module.exports = { createSessionMiddleware, SqliteSessionStore };
