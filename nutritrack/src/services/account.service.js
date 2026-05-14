const { getDb, persistDatabase } = require('../config/database');
const schema = require('../db/schema');
const { eq, and } = require('drizzle-orm');
const fs = require('fs');
const path = require('path');

/**
 * Export all user data as a JSON object.
 * @param {number} userId
 * @returns {Object} All user data
 */
async function exportUserData(userId) {
  const db = getDb();

  // Get user profile
  const users = await db.select()
    .from(schema.users)
    .where(eq(schema.users.id, userId))
    .limit(1);

  if (users.length === 0) {
    const { NotFoundError } = require('../utils/errors');
    throw new NotFoundError('User not found');
  }

  const user = users[0];

  // Get food logs
  const foodLogs = await db.select()
    .from(schema.foodLogs)
    .where(eq(schema.foodLogs.userId, userId))
    .orderBy(schema.foodLogs.logDate);

  // Get friends
  const friends = await db.select()
    .from(schema.friends)
    .where(
      eq(schema.friends.requesterId, userId)
    );

  const friendsIncoming = await db.select()
    .from(schema.friends)
    .where(
      eq(schema.friends.targetId, userId)
    );

  return {
    exportedAt: new Date().toISOString(),
    user: {
      id: user.id,
      yandexUid: user.yandexUid,
      email: user.email,
      name: user.name,
      avatarUrl: user.avatarUrl,
      gender: user.gender,
      weightKg: user.weightKg,
      heightCm: user.heightCm,
      birthYear: user.birthYear,
      activityFactor: user.activityFactor,
      deficitPercent: user.deficitPercent,
      privacySetting: user.privacySetting,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
    foodLogs: foodLogs.map(entry => ({
      date: entry.logDate,
      foodName: entry.foodName,
      weightG: entry.weightG,
      kcal: entry.kcal,
      proteinG: entry.proteinG,
      carbsG: entry.carbsG,
      fatG: entry.fatG,
      source: entry.source,
      createdAt: entry.createdAt,
    })),
    friends: {
      outgoing: friends.map(f => ({
        targetId: f.targetId,
        status: f.status,
        createdAt: f.createdAt,
      })),
      incoming: friendsIncoming.map(f => ({
        requesterId: f.requesterId,
        status: f.status,
        createdAt: f.createdAt,
      })),
    },
    totalMealsLogged: foodLogs.length,
  };
}

/**
 * Delete the user account and all associated data.
 * @param {number} userId
 */
async function deleteAccount(userId) {
  const db = getDb();

  // Verify user exists
  const users = await db.select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.id, userId))
    .limit(1);

  if (users.length === 0) {
    const { NotFoundError } = require('../utils/errors');
    throw new NotFoundError('User not found');
  }

  // Delete all food logs
  await db.delete(schema.foodLogs)
    .where(eq(schema.foodLogs.userId, userId));

  // Delete all friend relationships where user is involved
  await db.delete(schema.friends)
    .where(eq(schema.friends.requesterId, userId));

  await db.delete(schema.friends)
    .where(eq(schema.friends.targetId, userId));

  // Delete the user
  await db.delete(schema.users)
    .where(eq(schema.users.id, userId));

  persistDatabase();
}

module.exports = { exportUserData, deleteAccount };
