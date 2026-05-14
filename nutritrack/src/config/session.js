const session = require('express-session');
const config = require('./index');
const { getDb } = require('./database');

/**
 * SQLite session store for express-session.
 * Stores session data directly in the SQLite database.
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
      const row = stmt.get();
      if (row) {
        callback(null, JSON.parse(row.sess));
      } else {
        callback(null, null);
      }
      stmt.free();
    } catch (err) {
      callback(err);
    }
  }

  set(sid, sessionData, callback) {
    try {
      const db = getDb().__sqliteDb;
      const sess = JSON.stringify(sessionData);
      const expiredAt = Date.now() + (this.ttl * 1000);

      const stmt = db.prepare(
        'INSERT OR REPLACE INTO sessions (sid, sess, expired_at) VALUES (?, ?, ?)'
      );
      stmt.bind([sid, sess, expiredAt]);
      stmt.step();
      stmt.free();
      callback(null);
    } catch (err) {
      callback(err);
    }
  }

  destroy(sid, callback) {
    try {
      const db = getDb().__sqliteDb;
      const stmt = db.prepare('DELETE FROM sessions WHERE sid = ?');
      stmt.bind([sid]);
      stmt.step();
      stmt.free();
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
    resave: false,
    saveUninitialized: false,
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
