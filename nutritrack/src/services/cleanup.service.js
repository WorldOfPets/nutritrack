const fs = require('fs');
const path = require('path');
const { getDb, persistDatabase } = require('../config/database');
const schema = require('../db/schema');
const { lte } = require('drizzle-orm');
const logger = require('../utils/logger');

const UPLOADS_DIR = path.resolve(__dirname, '../../uploads');
const CACHE_RETENTION_DAYS = 30; // Keep analysis cache for 30 days
const UPLOAD_FILE_RETENTION_HOURS = 24; // Keep orphan upload files for 24h

/**
 * Clean up old temporary files in uploads/ directory.
 * Files older than UPLOAD_FILE_RETENTION_HOURS are removed.
 */
function cleanUploads() {
  if (!fs.existsSync(UPLOADS_DIR)) {
    logger.debug('Uploads directory does not exist, skipping cleanup');
    return;
  }

  const now = Date.now();
  const maxAge = UPLOAD_FILE_RETENTION_HOURS * 60 * 60 * 1000;
  let deletedCount = 0;

  try {
    const files = fs.readdirSync(UPLOADS_DIR);
    for (const file of files) {
      const filePath = path.join(UPLOADS_DIR, file);
      try {
        const stat = fs.statSync(filePath);
        if (stat.isFile() && (now - stat.mtimeMs) > maxAge) {
          fs.unlinkSync(filePath);
          deletedCount++;
        }
      } catch (err) {
        logger.warn(`Failed to process upload file ${file}: ${err.message}`);
      }
    }

    if (deletedCount > 0) {
      logger.info(`Cleanup: removed ${deletedCount} old upload file(s)`);
    }
  } catch (err) {
    logger.error('Failed to clean uploads directory:', err);
  }
}

/**
 * Clean up old entries in analysis_cache table.
 * Entries older than CACHE_RETENTION_DAYS are removed.
 */
async function cleanAnalysisCache() {
  try {
    const db = getDb();
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - CACHE_RETENTION_DAYS);
    const cutoffStr = cutoffDate.toISOString();

    const result = await db.delete(schema.analysisCache)
      .where(lte(schema.analysisCache.createdAt, cutoffStr));

    if (result.length > 0 && result[0].affectedRows && result[0].affectedRows > 0) {
      logger.info(`Cleanup: removed ${result[0].affectedRows} old cache entries`);
    }

    persistDatabase();
  } catch (err) {
    logger.error('Failed to clean analysis cache:', err);
  }
}

/**
 * Run all cleanup tasks.
 */
async function runAllCleanup() {
  logger.debug('Running scheduled cleanup...');
  cleanUploads();
  await cleanAnalysisCache();
}

module.exports = { cleanUploads, cleanAnalysisCache, runAllCleanup };
