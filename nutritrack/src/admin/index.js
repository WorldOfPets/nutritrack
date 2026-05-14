const express = require('express');
const path = require('path');
const config = require('../config/index');
const logger = require('../utils/logger');
const { UnauthorizedError } = require('../utils/errors');

/**
 * Lightweight admin dashboard for NutriTrack.
 * Provides a web UI to view and manage database records.
 * Uses Express + EJS + Drizzle ORM (no extra adapter needed).
 */

const ADMIN_USER = config.admin.email;
const ADMIN_PASS = config.admin.password;

/**
 * Simple basic-auth middleware for the admin panel.
 */
function adminAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (authHeader) {
    const base64 = authHeader.split(' ')[1];
    const decoded = Buffer.from(base64, 'base64').toString('utf-8');
    const [email, password] = decoded.split(':');

    if (email === ADMIN_USER && password === ADMIN_PASS) {
      req.adminUser = { email, role: 'admin' };
      return next();
    }
  }

  res.setHeader('WWW-Authenticate', 'Basic realm="NutriTrack Admin"');
  return res.status(401).json({ error: 'Admin authentication required' });
}

/**
 * Create the admin router.
 */
function createAdminRouter() {
  const router = express.Router();
  const schema = require('../db/schema');
  const { getDb } = require('../config/database');
  const { eq, desc, sql, like } = require('drizzle-orm');

  // All admin routes require auth
  router.use(adminAuth);

  // Dashboard — show table stats
  router.get('/', async (req, res) => {
    try {
      const db = getDb();
      const stats = {};

      for (const [name, table] of Object.entries(schema)) {
        const result = await db.select({ count: sql`COUNT(*)` }).from(table);
        stats[name] = result[0]?.count || 0;
      }

      res.json({
        success: true,
        stats,
        tables: Object.keys(schema),
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // List all records from a table
  router.get('/:table', async (req, res) => {
    try {
      const db = getDb();
      const tableName = req.params.table;
      const table = schema[tableName];

      if (!table) {
        return res.status(404).json({ error: `Table '${tableName}' not found` });
      }

      const limit = Math.min(parseInt(req.query.limit) || 50, 200);
      const offset = parseInt(req.query.offset) || 0;

      const rows = await db.select().from(table).limit(limit).offset(offset);
      const countResult = await db.select({ count: sql`COUNT(*)` }).from(table);
      const total = countResult[0]?.count || 0;

      // Get column info from first row
      const columns = rows.length > 0 ? Object.keys(rows[0]) : [];

      res.json({
        success: true,
        table: tableName,
        total,
        limit,
        offset,
        columns,
        rows,
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Get single record by ID
  router.get('/:table/:id', async (req, res) => {
    try {
      const db = getDb();
      const tableName = req.params.table;
      const table = schema[tableName];

      if (!table) {
        return res.status(404).json({ error: `Table '${tableName}' not found` });
      }

      const id = parseInt(req.params.id);
      const result = await db.select().from(table).where(eq(table.id, id)).limit(1);

      if (result.length === 0) {
        return res.status(404).json({ error: 'Record not found' });
      }

      res.json({ success: true, record: result[0] });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Delete a record
  router.delete('/:table/:id', async (req, res) => {
    try {
      const db = require('../config/database');
      const persistDatabase = db.persistDatabase;
      const drizzleDb = db.getDb();

      const tableName = req.params.table;
      const table = schema[tableName];

      if (!table) {
        return res.status(404).json({ error: `Table '${tableName}' not found` });
      }

      const id = parseInt(req.params.id);
      await drizzleDb.delete(table).where(eq(table.id, id));
      persistDatabase();

      res.json({ success: true, message: `Record #${id} deleted from ${tableName}` });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  logger.info(`Admin dashboard ready at ${config.admin.path}`);
  return router;
}

module.exports = { createAdminRouter };
