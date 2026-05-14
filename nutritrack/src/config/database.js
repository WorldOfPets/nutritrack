const path = require('path');
const initSqlJs = require('sql.js');
const fs = require('fs');
const { drizzle } = require('drizzle-orm/sql-js');
const config = require('./index');
const logger = require('../utils/logger');
const schema = require('../db/schema');

let db = null;

/**
 * Read all migration SQL files from the migrations directory.
 * Returns sorted by file prefix (e.g., 0000_*.sql, 0001_*.sql).
 */
function readMigrations() {
  const migrationsDir = path.resolve(__dirname, '../../migrations');
  if (!fs.existsSync(migrationsDir)) {
    return [];
  }

  const files = fs.readdirSync(migrationsDir)
    .filter(f => f.endsWith('.sql') && !f.startsWith('meta'))
    .sort();

  return files.map(file => ({
    name: file.replace('.sql', ''),
    sql: fs.readFileSync(path.join(migrationsDir, file), 'utf-8'),
  }));
}

/**
 * Apply pending migrations to the SQL.js database.
 * Tracks applied migrations in a `_migrations` table.
 */
function applyMigrations(sqliteDb) {
  // Create migration tracking table if it doesn't exist
  sqliteDb.run(`
    CREATE TABLE IF NOT EXISTS _migrations (
      name TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL
    );
  `);

  // Get already applied migrations
  const applied = new Set();
  try {
    const rows = sqliteDb.exec('SELECT name FROM _migrations ORDER BY name');
    if (rows.length > 0) {
      for (const row of rows[0].values) {
        applied.add(row[0]);
      }
    }
  } catch (e) {
    // Table might not exist yet — fine
  }

  const migrations = readMigrations();
  let pendingCount = 0;

  for (const migration of migrations) {
    if (applied.has(migration.name)) {
      continue;
    }

    logger.info(`Applying migration: ${migration.name}`);

    // Execute each statement in the migration (separated by --> statement-breakpoint)
    const statements = migration.sql
      .split('--> statement-breakpoint')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    for (const stmt of statements) {
      sqliteDb.run(stmt);
    }

    // Record migration as applied
    sqliteDb.run(
      'INSERT INTO _migrations (name, applied_at) VALUES (?, ?)',
      [migration.name, new Date().toISOString()]
    );

    pendingCount++;
  }

  if (pendingCount > 0) {
    logger.info(`Applied ${pendingCount} pending migration(s)`);
  } else {
    logger.info('No pending migrations');
  }
}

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

  // Apply any pending migrations
  applyMigrations(sqliteDb);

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
