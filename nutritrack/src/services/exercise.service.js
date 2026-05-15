const { getDb, persistDatabase } = require('../config/database');
const schema = require('../db/schema');
const { eq, and, sql, gte, lte } = require('drizzle-orm');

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
 * "Burned" now includes BMR/TDEE baseline (resting metabolism) plus activity.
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
  const workoutBurn = Math.round((workoutResult[0].total || 0) * 10) / 10 || 0;
  const stepsBurn = Math.round((stepsResult[0].total || 0) * 10) / 10 || 0;
  const activityBurn = Math.round((workoutBurn + stepsBurn) * 10) / 10;

  // Calculate BMR/TDEE baseline resting burn with defaults for missing fields
  let restingBurn = 0;
  let targetKcal = 0;
  try {
    const userResult = await db.select()
      .from(schema.users)
      .where(eq(schema.users.id, userId))
      .limit(1);

    if (userResult.length > 0) {
      const user = userResult[0];
      // Fill missing fields with sensible defaults:
      //   gender → 'other' (averaged formula)
      //   weight → 70 kg
      //   height → 170 cm
      //   age → 30 years
      const safeUser = {
        gender: user.gender || 'other',
        weightKg: user.weightKg || 70,
        heightCm: user.heightCm || 170,
        birthYear: user.birthYear || (new Date().getFullYear() - 30),
        activityFactor: user.activityFactor || 1.2,
        deficitPercent: user.deficitPercent || 15,
      };
      const nutritionService = require('./nutrition.service');
      const age = new Date().getFullYear() - safeUser.birthYear;
      const bmr = nutritionService.calculateBMR(safeUser.gender, safeUser.weightKg, safeUser.heightCm, age);
      const tdee = nutritionService.calculateTDEE(bmr, safeUser.activityFactor);
      const target = nutritionService.calculateTargetCalories(tdee, safeUser.deficitPercent);

      restingBurn = Math.round(tdee);
      targetKcal = Math.round(target);
    }
  } catch (err) {
    // Ultimate fallback
  }

  // Absolute fallback if something went wrong
  if (restingBurn === 0) {
    restingBurn = 1900;
  }

  const totalBurned = Math.round((restingBurn + activityBurn) * 10) / 10;
  const netKcal = Math.round((kcalConsumed - totalBurned) * 10) / 10;

  return {
    kcalConsumed,
    restingBurn,
    activityBurn,
    totalBurned,
    targetKcal,
    netKcal,
  };
}

/**
 * Get monthly summary: food entries, workouts, steps per day.
 */
async function getMonthlySummary(userId, year, month) {
  const db = getDb();
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  const daysInMonth = new Date(year, month, 0).getDate();
  const endDate = `${year}-${String(month).padStart(2, '0')}-${String(daysInMonth).padStart(2, '0')}`;

  // Food entries by date
  const foodResult = await db.select({
    logDate: schema.foodLogs.logDate,
    totalKcal: sql`SUM(${schema.foodLogs.kcal})`,
    totalProtein: sql`SUM(${schema.foodLogs.proteinG})`,
    totalCarbs: sql`SUM(${schema.foodLogs.carbsG})`,
    totalFat: sql`SUM(${schema.foodLogs.fatG})`,
    entryCount: sql`COUNT(*)`,
  })
    .from(schema.foodLogs)
    .where(and(
      eq(schema.foodLogs.userId, userId),
      gte(schema.foodLogs.logDate, startDate),
      lte(schema.foodLogs.logDate, endDate)
    ))
    .groupBy(schema.foodLogs.logDate);

  // Workouts by date
  const workoutResult = await db.select({
    logDate: schema.workouts.logDate,
    totalKcal: sql`SUM(${schema.workouts.kcalBurned})`,
    count: sql`COUNT(*)`,
  })
    .from(schema.workouts)
    .where(and(
      eq(schema.workouts.userId, userId),
      gte(schema.workouts.logDate, startDate),
      lte(schema.workouts.logDate, endDate)
    ))
    .groupBy(schema.workouts.logDate);

  // Steps by date
  const stepsResult = await db.select({
    logDate: schema.stepsLogs.logDate,
    steps: schema.stepsLogs.steps,
    kcalBurned: schema.stepsLogs.kcalBurned,
  })
    .from(schema.stepsLogs)
    .where(and(
      eq(schema.stepsLogs.userId, userId),
      gte(schema.stepsLogs.logDate, startDate),
      lte(schema.stepsLogs.logDate, endDate)
    ));

  // Build day map
  const foodMap = {};
  for (const row of foodResult) {
    foodMap[row.logDate] = {
      kcal: Math.round(row.totalKcal),
      proteinG: Math.round(row.totalProtein * 10) / 10,
      carbsG: Math.round(row.totalCarbs * 10) / 10,
      fatG: Math.round(row.totalFat * 10) / 10,
      entryCount: row.entryCount,
    };
  }

  const workoutMap = {};
  for (const row of workoutResult) {
    workoutMap[row.logDate] = {
      kcal: Math.round(row.totalKcal),
      count: row.count,
    };
  }

  const stepsMap = {};
  for (const row of stepsResult) {
    stepsMap[row.logDate] = {
      steps: row.steps,
      kcal: Math.round(row.kcalBurned),
    };
  }

  // Assemble days array
  const days = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    days.push({
      date: dateStr,
      day: d,
      food: foodMap[dateStr] || null,
      workout: workoutMap[dateStr] || null,
      steps: stepsMap[dateStr] || null,
    });
  }

  return { year, month, days };
}

module.exports = {
  createWorkout,
  getWorkoutsByDate,
  getWorkoutBurnTotal,
  deleteWorkout,
  setSteps,
  getStepsByDate,
  getDailyDeficitData,
  getMonthlySummary,
};
