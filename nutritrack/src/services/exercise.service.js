const { getDb, persistDatabase } = require('../config/database');
const schema = require('../db/schema');
const { eq, and, sql } = require('drizzle-orm');

/**
 * Log a workout entry.
 */
async function createWorkout(userId, data) {
  const db = getDb();
  const now = new Date().toISOString();
  const logDate = data.logDate || new Date().toISOString().split('T')[0];

  const entry = {
    userId,
    logDate,
    exerciseType: data.exerciseType,
    durationMinutes: data.durationMinutes,
    kcalBurned: data.kcalBurned,
    createdAt: now,
  };

  const result = await db.insert(schema.workouts).values(entry).returning();
  persistDatabase();
  return result[0];
}

/**
 * Get workouts for a user on a specific date.
 */
async function getWorkoutsByDate(userId, date) {
  const db = getDb();
  return await db.select()
    .from(schema.workouts)
    .where(and(
      eq(schema.workouts.userId, userId),
      eq(schema.workouts.logDate, date)
    ))
    .orderBy(schema.workouts.createdAt);
}

/**
 * Get total calories burned from workouts on a specific date.
 */
async function getWorkoutBurnTotal(userId, date) {
  const db = getDb();
  const result = await db.select({
    total: sql`SUM(${schema.workouts.kcalBurned})`,
    count: sql`COUNT(*)`,
  })
    .from(schema.workouts)
    .where(and(
      eq(schema.workouts.userId, userId),
      eq(schema.workouts.logDate, date)
    ));

  return {
    kcalBurned: Math.round(result[0].total * 10) / 10 || 0,
    count: result[0].count || 0,
  };
}

/**
 * Delete a workout entry.
 */
async function deleteWorkout(entryId, userId) {
  const db = getDb();

  const existing = await db.select()
    .from(schema.workouts)
    .where(and(
      eq(schema.workouts.id, Number(entryId)),
      eq(schema.workouts.userId, userId)
    ))
    .limit(1);

  if (existing.length === 0) {
    const { NotFoundError } = require('../utils/errors');
    throw new NotFoundError('Workout entry not found');
  }

  await db.delete(schema.workouts)
    .where(eq(schema.workouts.id, Number(entryId)));

  persistDatabase();
}

/**
 * Log or update daily step count.
 */
async function setSteps(userId, data) {
  const db = getDb();
  const now = new Date().toISOString();
  const logDate = data.logDate || new Date().toISOString().split('T')[0];

  // Steps burned: ~0.04 kcal per step on average
  const kcalBurned = Math.round(data.steps * 0.04 * 10) / 10;

  // Check if entry exists for this date
  const existing = await db.select()
    .from(schema.stepsLogs)
    .where(and(
      eq(schema.stepsLogs.userId, userId),
      eq(schema.stepsLogs.logDate, logDate)
    ))
    .limit(1);

  if (existing.length > 0) {
    const updated = await db.update(schema.stepsLogs)
      .set({
        steps: data.steps,
        kcalBurned,
        createdAt: now,
      })
      .where(eq(schema.stepsLogs.id, existing[0].id))
      .returning();
    persistDatabase();
    return updated[0];
  }

  const result = await db.insert(schema.stepsLogs).values({
    userId,
    logDate,
    steps: data.steps,
    kcalBurned,
    createdAt: now,
  }).returning();

  persistDatabase();
  return result[0];
}

/**
 * Get steps for a user on a specific date.
 */
async function getStepsByDate(userId, date) {
  const db = getDb();

  const result = await db.select()
    .from(schema.stepsLogs)
    .where(and(
      eq(schema.stepsLogs.userId, userId),
      eq(schema.stepsLogs.logDate, date)
    ))
    .limit(1);

  return result[0] || null;
}

/**
 * Get total deficit-calculation data for a date (kcal consumed, burned).
 */
async function getDailyDeficitData(userId, date) {
  const db = getDb();

  // Food calories consumed
  const foodResult = await db.select({
    total: sql`SUM(${schema.foodLogs.kcal})`,
  })
    .from(schema.foodLogs)
    .where(and(
      eq(schema.foodLogs.userId, userId),
      eq(schema.foodLogs.logDate, date)
    ));

  // Workout calories burned
  const workoutResult = await db.select({
    total: sql`SUM(${schema.workouts.kcalBurned})`,
  })
    .from(schema.workouts)
    .where(and(
      eq(schema.workouts.userId, userId),
      eq(schema.workouts.logDate, date)
    ));

  // Steps calories burned
  const stepsResult = await db.select({
    total: sql`SUM(${schema.stepsLogs.kcalBurned})`,
  })
    .from(schema.stepsLogs)
    .where(and(
      eq(schema.stepsLogs.userId, userId),
      eq(schema.stepsLogs.logDate, date)
    ));

  const kcalConsumed = Math.round(foodResult[0].total * 10) / 10 || 0;
  const kcalBurned = Math.round(
    ((workoutResult[0].total || 0) + (stepsResult[0].total || 0)) * 10
  ) / 10 || 0;

  return {
    kcalConsumed,
    kcalBurned,
    netKcal: Math.round((kcalConsumed - kcalBurned) * 10) / 10,
  };
}

module.exports = {
  createWorkout,
  getWorkoutsByDate,
  getWorkoutBurnTotal,
  deleteWorkout,
  setSteps,
  getStepsByDate,
  getDailyDeficitData,
};
