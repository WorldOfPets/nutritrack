/**
 * POST /api/log
 * Add a food log entry.
 * Body: { foodName, weightG, kcalPer100g, proteinPer100g, carbsPer100g, fatPer100g, logDate?, source? }
 */
async function create(req, res, next) {
  try {
    const logService = require('../services/log.service');
    const entry = await logService.createEntry(req.user.id, req.validatedData);
    res.status(201).json({ success: true, entry });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/log/:date
 * Get all food entries and daily totals for a given date.
 */
async function getByDate(req, res, next) {
  try {
    const logService = require('../services/log.service');
    const date = req.params.date;
    const entries = await logService.getEntriesByDate(req.user.id, date);
    const totals = await logService.getDailyTotals(req.user.id, date);
    res.json({ date, entries, totals });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/log/:id
 * Update a food log entry.
 */
async function update(req, res, next) {
  try {
    const logService = require('../services/log.service');
    const entry = await logService.updateEntry(req.params.id, req.user.id, req.validatedData);
    res.json({ success: true, entry });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/log/:id
 * Delete a food log entry.
 */
async function delete_(req, res, next) {
  try {
    const logService = require('../services/log.service');
    await logService.deleteEntry(req.params.id, req.user.id);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

module.exports = { create, getByDate, update, delete: delete_ };
