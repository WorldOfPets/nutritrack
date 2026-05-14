const path = require('path');
const fs = require('fs');
const openrouterService = require('../services/openrouter.service');
const { hashFile } = require('../utils/hash');
const { getDb, persistDatabase } = require('../config/database');
const schema = require('../db/schema');
const { eq } = require('drizzle-orm');
const logger = require('../utils/logger');

/**
 * POST /api/food/analyze
 * Upload photo, analyze via OpenRouter, return nutritional info per 100g.
 */
async function analyze(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided.' });
    }

    const filePath = req.file.path;
    let result;

    // Check cache by image hash
    const imageHash = await hashFile(filePath);
    const db = getDb();
    const cached = await db.select().from(schema.analysisCache)
      .where(eq(schema.analysisCache.imageHash, imageHash))
      .limit(1);

    if (cached.length > 0) {
      result = JSON.parse(cached[0].resultJson);
      logger.info(`Cache hit for image hash ${imageHash}`);
    } else {
      // Call OpenRouter API
      result = await openrouterService.analyzeImage(filePath);

      // Save to cache
      const now = new Date().toISOString();
      await db.insert(schema.analysisCache).values({
        imageHash,
        resultJson: JSON.stringify(result),
        createdAt: now,
      });
      persistDatabase();

      logger.info(`AI analysis completed for image hash ${imageHash}`);
    }

    // Clean up temp file
    fs.unlink(filePath, (err) => {
      if (err) logger.warn(`Failed to delete temp file ${filePath}: ${err.message}`);
    });

    res.json(result);
  } catch (err) {
    // Clean up temp file on error too
    if (req.file && req.file.path) {
      fs.unlink(req.file.path, () => {});
    }
    next(err);
  }
}

module.exports = { analyze };
