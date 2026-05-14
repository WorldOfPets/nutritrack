const { getDb, persistDatabase } = require('../config/database');
const schema = require('../db/schema');
const { eq, and, or, sql, like, ne } = require('drizzle-orm');
const { AppError, NotFoundError } = require('../utils/errors');
const logService = require('./log.service');

/**
 * Send a friend request.
 */
async function sendRequest(requesterId, targetId) {
  if (requesterId === Number(targetId)) {
    throw new AppError('Cannot send friend request to yourself.', 400);
  }

  const db = getDb();
  const now = new Date().toISOString();

  // Check if request already exists
  const existing = await db.select()
    .from(schema.friends)
    .where(or(
      and(eq(schema.friends.requesterId, requesterId), eq(schema.friends.targetId, Number(targetId))),
      and(eq(schema.friends.requesterId, Number(targetId)), eq(schema.friends.targetId, requesterId))
    ))
    .limit(1);

  if (existing.length > 0) {
    const rel = existing[0];
    if (rel.status === 'accepted') {
      throw new AppError('You are already friends.', 400);
    }
    if (rel.status === 'pending') {
      throw new AppError('Friend request already exists.', 400);
    }
  }

  const result = await db.insert(schema.friends).values({
    requesterId,
    targetId: Number(targetId),
    status: 'pending',
    createdAt: now,
  }).returning();

  persistDatabase();
  return result[0];
}

/**
 * Accept or decline a friend request.
 */
async function respondToRequest(friendshipId, userId, status) {
  const db = getDb();

  const existing = await db.select()
    .from(schema.friends)
    .where(eq(schema.friends.id, Number(friendshipId)))
    .limit(1);

  if (existing.length === 0) {
    throw new NotFoundError('Friend request not found.');
  }

  const request = existing[0];

  // Only the target user can respond
  if (request.targetId !== userId) {
    throw new AppError('You are not authorized to respond to this request.', 403);
  }

  if (request.status !== 'pending') {
    throw new AppError('This request has already been processed.', 400);
  }

  await db.update(schema.friends)
    .set({ status })
    .where(eq(schema.friends.id, Number(friendshipId)));

  persistDatabase();
  return { friendshipId: Number(friendshipId), status };
}

/**
 * Get list of accepted friends for a user.
 */
async function getFriendsList(userId) {
  const db = getDb();

  const friendships = await db.select()
    .from(schema.friends)
    .where(or(
      and(eq(schema.friends.requesterId, userId), eq(schema.friends.status, 'accepted')),
      and(eq(schema.friends.targetId, userId), eq(schema.friends.status, 'accepted'))
    ));

  const friendIds = friendships.map(f =>
    f.requesterId === userId ? f.targetId : f.requesterId
  );

  if (friendIds.length === 0) return [];

  // Fetch friend user data
  const allUsers = await db.select({
    id: schema.users.id,
    name: schema.users.name,
    avatarUrl: schema.users.avatarUrl,
    privacySetting: schema.users.privacySetting,
  })
    .from(schema.users);

  return allUsers
    .filter(u => friendIds.includes(u.id))
    .map(user => {
      const friendship = friendships.find(f =>
        (f.requesterId === user.id || f.targetId === user.id)
      );
      return { ...user, friendshipId: friendship.id, since: friendship.createdAt };
    });
}

/**
 * Get pending friend requests for a user.
 */
async function getPendingRequests(userId) {
  const db = getDb();

  const incoming = await db.select()
    .from(schema.friends)
    .where(and(
      eq(schema.friends.targetId, userId),
      eq(schema.friends.status, 'pending')
    ));

  const outgoing = await db.select()
    .from(schema.friends)
    .where(and(
      eq(schema.friends.requesterId, userId),
      eq(schema.friends.status, 'pending')
    ));

  // Fetch requester info for incoming
  const requesterIds = incoming.map(r => r.requesterId);
  let requesters = [];
  if (requesterIds.length > 0) {
    const allUsers = await db.select({
      id: schema.users.id,
      name: schema.users.name,
      avatarUrl: schema.users.avatarUrl,
    }).from(schema.users);

    requesters = allUsers.filter(u => requesterIds.includes(u.id));
  }

  return {
    incoming: incoming.map(r => ({
      friendshipId: r.id,
      requester: requesters.find(u => u.id === r.requesterId) || { id: r.requesterId },
      createdAt: r.createdAt,
    })),
    outgoing: outgoing.map(r => ({
      friendshipId: r.id,
      targetId: r.targetId,
      createdAt: r.createdAt,
    })),
  };
}

/**
 * Search users by name or email.
 */
async function searchUsers(query, currentUserId) {
  const db = getDb();
  const pattern = `%${query}%`;

  const allUsers = await db.select({
    id: schema.users.id,
    name: schema.users.name,
    avatarUrl: schema.users.avatarUrl,
    email: schema.users.email,
  })
    .from(schema.users)
    .where(and(
      or(
        like(schema.users.name, pattern),
        like(schema.users.email, pattern)
      ),
      ne(schema.users.id, currentUserId)
    ))
    .limit(20);

  return allUsers;
}

/**
 * Remove a friend or cancel a request.
 */
async function removeFriend(friendshipId, userId) {
  const db = getDb();

  const existing = await db.select()
    .from(schema.friends)
    .where(eq(schema.friends.id, Number(friendshipId)))
    .limit(1);

  if (existing.length === 0) {
    throw new NotFoundError('Friendship not found.');
  }

  const friendship = existing[0];

  if (friendship.requesterId !== userId && friendship.targetId !== userId) {
    throw new AppError('You are not part of this friendship.', 403);
  }

  await db.delete(schema.friends)
    .where(eq(schema.friends.id, Number(friendshipId)));

  persistDatabase();
}

/**
 * Check friendship status between two users.
 */
async function checkFriendship(userId1, userId2) {
  const db = getDb();

  const result = await db.select()
    .from(schema.friends)
    .where(or(
      and(eq(schema.friends.requesterId, userId1), eq(schema.friends.targetId, userId2)),
      and(eq(schema.friends.requesterId, userId2), eq(schema.friends.targetId, userId1))
    ))
    .limit(1);

  return result.length > 0 ? result[0].status : null;
}

/**
 * Get public profile for a user by username/name.
 */
async function getPublicProfile(username, viewerId) {
  const db = getDb();

  const users = await db.select()
    .from(schema.users)
    .where(eq(schema.users.name, username))
    .limit(1);

  if (users.length === 0) return null;

  const user = users[0];

  // Check privacy
  if (user.privacySetting === 'private') {
    return {
      name: user.name,
      avatarUrl: user.avatarUrl,
      privacySetting: 'private',
      message: 'This user has hidden their profile.',
    };
  }

  // Count total days with entries
  const daysResult = await db.select({
    count: sql`COUNT(DISTINCT ${schema.foodLogs.logDate})`,
  })
    .from(schema.foodLogs)
    .where(eq(schema.foodLogs.userId, user.id));

  const publicProfile = {
    id: user.id,
    name: user.name,
    avatarUrl: user.avatarUrl,
    daysTracked: daysResult[0].count,
    privacySetting: user.privacySetting,
  };

  // Show weekly aggregates if public or friends
  if (user.privacySetting === 'public' || viewerId) {
    const aggregates = await logService.getWeeklyAggregates(user.id, new Date().toISOString().split('T')[0]);
    publicProfile.weeklyAggregates = aggregates;
  }

  return publicProfile;
}

module.exports = {
  sendRequest,
  respondToRequest,
  getFriendsList,
  getPendingRequests,
  searchUsers,
  removeFriend,
  checkFriendship,
  getPublicProfile,
};
