const { getDb, persistDatabase } = require('../config/database');
const schema = require('../db/schema');
const { eq, and, sql, gte, lte } = require('drizzle-orm');
const { NotFoundError } = require('../utils/errors');

/**
 * Create a new food log entry, calculating actual macros from per-100g values and weight.
 */
async function createEntry(userId, data) {
  const db = getDb();
  const now = new Date().toISOString();
  const logDate = data.logDate || new Date().toISOString().split('T')[0];

  // Calculate actual values from per-100g and actual weight
  const factor = data.weightG / 100;

  const entry = {
    userId,
    logDate,
    foodName: data.foodName,
    weightG: data.weightG,
    kcal: Math.round((data.kcalPer100g * factor) * 10) / 10,
    proteinG: Math.round((data.proteinPer100g * factor) * 10) / 10,
    carbsG: Math.round((data.carbsPer100g * factor) * 10) / 10,
    fatG: Math.round((data.fatPer100g * factor) * 10) / 10,
    imageHash: data.imageHash || null,
    source: data.source || 'manual',
    createdAt: now,
  };

  const result = await db.insert(schema.foodLogs).values(entry).returning();
  persistDatabase();
  return result[0];
}

/**
 * Get all food entries for a user on a specific date.
 */
async function getEntriesByDate(userId, date) {
  const db = getDb();
  return await db.select()
    .from(schema.foodLogs)
    .where(and(
      eq(schema.foodLogs.userId, userId),
      eq(schema.foodLogs.logDate, date)
    ))
    .orderBy(schema.foodLogs.createdAt);
}

/**
 * Get daily totals (sum of all macros) for a user on a specific date.
 */
async function getDailyTotals(userId, date) {
  const db = getDb();
  const result = await db.select({
    totalKcal: sql`SUM(${schema.foodLogs.kcal})`,
    totalProtein: sql`SUM(${schema.foodLogs.proteinG})`,
    totalCarbs: sql`SUM(${schema.foodLogs.carbsG})`,
    totalFat: sql`SUM(${schema.foodLogs.fatG})`,
    entryCount: sql`COUNT(*)`,
  })
    .from(schema.foodLogs)
    .where(and(
      eq(schema.foodLogs.userId, userId),
      eq(schema.foodLogs.logDate, date)
    ));

  return {
    kcal: Math.round(result[0].totalKcal * 10) / 10 || 0,
    proteinG: Math.round(result[0].totalProtein * 10) / 10 || 0,
    carbsG: Math.round(result[0].totalCarbs * 10) / 10 || 0,
    fatG: Math.round(result[0].totalFat * 10) / 10 || 0,
    entryCount: result[0].entryCount || 0,
  };
}

/**
 * Get dates that have entries for a given user and month.
 */
async function getDatesWithEntries(userId, year, month) {
  const db = getDb();
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  const endDate = `${year}-${String(month).padStart(2, '0')}-31`;

  const result = await db.select({
    logDate: schema.foodLogs.logDate,
    count: sql`COUNT(*)`,
  })
    .from(schema.foodLogs)
    .where(and(
      eq(schema.foodLogs.userId, userId),
      gte(schema.foodLogs.logDate, startDate),
      lte(schema.foodLogs.logDate, endDate)
    ))
    .groupBy(schema.foodLogs.logDate);

  return result.map(r => r.logDate);
}

/**
 * Update a food log entry.
 */
async function updateEntry(entryId, userId, data) {
  const db = getDb();

  // Verify ownership
  const existing = await db.select()
    .from(schema.foodLogs)
    .where(and(
      eq(schema.foodLogs.id, Number(entryId)),
      eq(schema.foodLogs.userId, userId)
    ))
    .limit(1);

  if (existing.length === 0) {
    throw new NotFoundError('Food entry not found');
  }

  const factor = data.weightG / 100;
  const updates = {
    foodName: data.foodName,
    weightG: data.weightG,
    kcal: Math.round((data.kcalPer100g * factor) * 10) / 10,
    proteinG: Math.round((data.proteinPer100g * factor) * 10) / 10,
    carbsG: Math.round((data.carbsPer100g * factor) * 10) / 10,
    fatG: Math.round((data.fatPer100g * factor) * 10) / 10,
  };

  await db.update(schema.foodLogs)
    .set(updates)
    .where(eq(schema.foodLogs.id, Number(entryId)));

  persistDatabase();

  const updated = await db.select()
    .from(schema.foodLogs)
    .where(eq(schema.foodLogs.id, Number(entryId)))
    .limit(1);

  return updated[0];
}

/**
 * Delete a food log entry.
 */
async function deleteEntry(entryId, userId) {
  const db = getDb();

  const existing = await db.select()
    .from(schema.foodLogs)
    .where(and(
      eq(schema.foodLogs.id, Number(entryId)),
      eq(schema.foodLogs.userId, userId)
    ))
    .limit(1);

  if (existing.length === 0) {
    throw new NotFoundError('Food entry not found');
  }

  await db.delete(schema.foodLogs)
    .where(eq(schema.foodLogs.id, Number(entryId)));

  persistDatabase();
}

/**
 * Get weekly aggregated macros for a user (for public profile).
 */
async function getWeeklyAggregates(userId, endDate) {
  const db = getDb();
  const startDate = new Date(endDate);
  startDate.setDate(startDate.getDate() - 6);
  const startStr = startDate.toISOString().split('T')[0];

  const result = await db.select({
    totalKcal: sql`SUM(${schema.foodLogs.kcal})`,
    totalProtein: sql`SUM(${schema.foodLogs.proteinG})`,
    totalCarbs: sql`SUM(${schema.foodLogs.carbsG})`,
    totalFat: sql`SUM(${schema.foodLogs.fatG})`,
    daysLogged: sql`COUNT(DISTINCT ${schema.foodLogs.logDate})`,
  })
    .from(schema.foodLogs)
    .where(and(
      eq(schema.foodLogs.userId, userId),
      gte(schema.foodLogs.logDate, startStr),
      lte(schema.foodLogs.logDate, endDate)
    ));

  return {
    avgKcal: result[0].totalKcal ? Math.round(result[0].totalKcal / result[0].daysLogged) : 0,
    avgProteinG: result[0].totalProtein ? Math.round((result[0].totalProtein / result[0].daysLogged) * 10) / 10 : 0,
    avgCarbsG: result[0].totalCarbs ? Math.round((result[0].totalCarbs / result[0].daysLogged) * 10) / 10 : 0,
    avgFatG: result[0].totalFat ? Math.round((result[0].totalFat / result[0].daysLogged) * 10) / 10 : 0,
    daysLogged: result[0].daysLogged || 0,
  };
}

module.exports = {
  createEntry,
  getEntriesByDate,
  getDailyTotals,
  getDatesWithEntries,
  updateEntry,
  deleteEntry,
  getWeeklyAggregates,
};
