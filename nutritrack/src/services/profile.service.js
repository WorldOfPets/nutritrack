const { getDb, persistDatabase } = require('../config/database');
const schema = require('../db/schema');
const { eq } = require('drizzle-orm');
const nutritionService = require('./nutrition.service');

/**
 * Get user profile with calculated nutritional norms.
 */
async function getProfile(userId) {
  const db = getDb();
  const result = await db.select()
    .from(schema.users)
    .where(eq(schema.users.id, userId))
    .limit(1);

  if (result.length === 0) {
    return null;
  }

  const user = result[0];
  const norms = calculateNorms(user);

  return { ...user, norms };
}

/**
 * Update user profile parameters.
 * Allowed fields: gender, weightKg, heightCm, birthYear, activityFactor, deficitPercent, privacySetting
 */
async function updateProfile(userId, data) {
  const db = getDb();
  const now = new Date().toISOString();

  const updates = { updatedAt: now };
  const allowedFields = ['gender', 'weightKg', 'heightCm', 'birthYear', 'activityFactor', 'deficitPercent', 'privacySetting'];

  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      updates[field] = data[field];
    }
  }

  await db.update(schema.users)
    .set(updates)
    .where(eq(schema.users.id, userId));

  persistDatabase();

  // Return updated profile with norms
  const result = await db.select()
    .from(schema.users)
    .where(eq(schema.users.id, userId))
    .limit(1);

  const user = result[0];
  const norms = calculateNorms(user);

  return { ...user, norms };
}

/**
 * Calculate BMR, TDEE, and target calories for a user.
 */
function calculateNorms(user) {
  if (!user.gender || !user.weightKg || !user.heightCm || !user.birthYear) {
    return null;
  }

  const age = new Date().getFullYear() - user.birthYear;
  if (age < 1 || age > 120) return null;

  const bmr = nutritionService.calculateBMR(user.gender, user.weightKg, user.heightCm, age);
  const tdee = nutritionService.calculateTDEE(bmr, user.activityFactor);
  const targetKcal = nutritionService.calculateTargetCalories(tdee, user.deficitPercent);

  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    targetKcal: Math.round(targetKcal),
    deficitPercent: user.deficitPercent,
  };
}

module.exports = { getProfile, updateProfile };
