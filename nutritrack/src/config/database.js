const path = require('path');
const initSqlJs = require('sql.js');
const fs = require('fs');
const { drizzle } = require('drizzle-orm/sql-js');
const config = require('./index');
const logger = require('../utils/logger');
const schema = require('../db/schema');

let db = null;

/**
 * Initialize the SQLite database and return a Drizzle ORM instance.
 * Must be called once at application startup.
 */
async function initializeDatabase() {
  const dbPath = path.resolve(__dirname, '../../', config.database.path);
  const dbDir = path.dirname(dbPath);

  // Ensure data directory exists
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  const SQL = await initSqlJs();

  let sqliteDb;
  if (fs.existsSync(dbPath)) {
    const buffer = fs.readFileSync(dbPath);
    sqliteDb = new SQL.Database(buffer);
    logger.info(`Database loaded from ${dbPath}`);
  } else {
    sqliteDb = new SQL.Database();
    logger.info(`New database created at ${dbPath}`);
  }

  // Enable WAL mode for better performance
  sqliteDb.run('PRAGMA journal_mode=WAL;');
  sqliteDb.run('PRAGMA foreign_keys=ON;');

  // Create a drizzle instance from the SQL.js database
  db = drizzle(sqliteDb, { schema });

  // Save reference for persistence
  db.__sqliteDb = sqliteDb;
  db.__dbPath = dbPath;

  logger.info('Database initialized successfully');
  return db;
}

/**
 * Get the database instance. Throws if not initialized.
 */
function getDb() {
  if (!db) {
    throw new Error('Database not initialized. Call initializeDatabase() first.');
  }
  return db;
}

/**
 * Persist the database to disk (sql.js keeps everything in memory by default).
 */
function persistDatabase() {
  if (db && db.__sqliteDb) {
    const data = db.__sqliteDb.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(db.__dbPath, buffer);
  }
}

module.exports = { initializeDatabase, getDb, persistDatabase };
