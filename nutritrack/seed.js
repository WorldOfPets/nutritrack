/**
 * Seed script — creates test users with sample data.
 * Run with: node seed.js
 */
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const { initializeDatabase, getDb, persistDatabase } = require('./src/config/database');
const schema = require('./src/db/schema');
const { eq, and } = require('drizzle-orm');
const logger = require('./src/utils/logger');

async function seed() {
  logger.info('Starting database seed...');
  await initializeDatabase();
  const db = getDb();

  const now = new Date().toISOString();

  // ── Test Users ──────────────────────────────────────────────
  const testUsers = [
    {
      yandexUid: 'test-public-1',
      email: 'ivan@example.com',
      name: 'Иван Петров',
      gender: 'm',
      weightKg: 80,
      heightCm: 180,
      birthYear: 1990,
      activityFactor: 1.55,
      deficitPercent: 15,
      privacySetting: 'public',
    },
    {
      yandexUid: 'test-public-2',
      email: 'maria@example.com',
      name: 'Мария Смирнова',
      gender: 'f',
      weightKg: 60,
      heightCm: 165,
      birthYear: 1995,
      activityFactor: 1.375,
      deficitPercent: 20,
      privacySetting: 'public',
    },
    {
      yandexUid: 'test-private-1',
      email: 'alex@example.com',
      name: 'Алексей Кузнецов',
      gender: 'm',
      weightKg: 75,
      heightCm: 175,
      birthYear: 1988,
      activityFactor: 1.2,
      deficitPercent: 10,
      privacySetting: 'private',
    },
    {
      yandexUid: 'test-friends-1',
      email: 'elena@example.com',
      name: 'Елена Попова',
      gender: 'f',
      weightKg: 55,
      heightCm: 162,
      birthYear: 1998,
      activityFactor: 1.55,
      deficitPercent: 15,
      privacySetting: 'friends',
    },
    // Additional users for friends search
    {
      yandexUid: 'test-find-1',
      email: 'dmitry@example.com',
      name: 'Дмитрий Соколов',
      gender: 'm',
      weightKg: 72,
      heightCm: 178,
      birthYear: 1992,
      activityFactor: 1.375,
      deficitPercent: 15,
      privacySetting: 'public',
    },
    {
      yandexUid: 'test-find-2',
      email: 'anna@example.com',
      name: 'Анна Морозова',
      gender: 'f',
      weightKg: 58,
      heightCm: 163,
      birthYear: 1997,
      activityFactor: 1.2,
      deficitPercent: 10,
      privacySetting: 'public',
    },
    {
      yandexUid: 'test-find-3',
      email: 'sergey@example.com',
      name: 'Сергей Волков',
      gender: 'm',
      weightKg: 85,
      heightCm: 185,
      birthYear: 1985,
      activityFactor: 1.55,
      deficitPercent: 20,
      privacySetting: 'public',
    },
    {
      yandexUid: 'test-find-4',
      email: 'olga@example.com',
      name: 'Ольга Новикова',
      gender: 'f',
      weightKg: 63,
      heightCm: 167,
      birthYear: 1993,
      activityFactor: 1.375,
      deficitPercent: 15,
      privacySetting: 'public',
    },
    {
      yandexUid: 'test-find-5',
      email: 'pavel@example.com',
      name: 'Павел Козлов',
      gender: 'm',
      weightKg: 78,
      heightCm: 176,
      birthYear: 1991,
      activityFactor: 1.2,
      deficitPercent: 10,
      privacySetting: 'public',
    },
    {
      yandexUid: 'test-find-6',
      email: 'tatyana@example.com',
      name: 'Татьяна Лебедева',
      gender: 'f',
      weightKg: 56,
      heightCm: 160,
      birthYear: 1996,
      activityFactor: 1.55,
      deficitPercent: 20,
      privacySetting: 'public',
    },
  ];

  const userIds = [];

  for (const u of testUsers) {
    const existing = await db.select()
      .from(schema.users)
      .where(eq(schema.users.yandexUid, u.yandexUid))
      .limit(1);

    if (existing.length > 0) {
      userIds.push(existing[0].id);
      logger.info(`User already exists: ${u.name} (id=${existing[0].id})`);
      continue;
    }

    const result = await db.insert(schema.users).values({
      ...u,
      avatarUrl: null,
      createdAt: now,
      updatedAt: now,
    }).returning();
    userIds.push(result[0].id);
    logger.info(`Created user: ${u.name} (id=${result[0].id})`);
  }

  // ── Food Logs for last 7 days ──────────────────────────────
  const foods = [
    { name: 'Гречка с курицей', weight: 250, kcal: 132, protein: 8.5, fat: 3.2, carbs: 19.8 },
    { name: 'Овсяная каша', weight: 200, kcal: 88, protein: 3.2, fat: 1.8, carbs: 15.0 },
    { name: 'Салат Цезарь', weight: 180, kcal: 185, protein: 12.0, fat: 14.0, carbs: 5.0 },
    { name: 'Яблоко', weight: 150, kcal: 52, protein: 0.3, fat: 0.2, carbs: 14.0 },
    { name: 'Борщ', weight: 300, kcal: 45, protein: 2.5, fat: 1.5, carbs: 5.5 },
    { name: 'Творог 5%', weight: 150, kcal: 121, protein: 16.0, fat: 5.0, carbs: 3.0 },
    { name: 'Рис с овощами', weight: 220, kcal: 115, protein: 2.8, fat: 1.5, carbs: 23.0 },
    { name: 'Банан', weight: 120, kcal: 96, protein: 1.2, fat: 0.3, carbs: 22.0 },
    { name: 'Куриная грудка', weight: 200, kcal: 165, protein: 31.0, fat: 3.6, carbs: 0.0 },
    { name: 'Омлет', weight: 180, kcal: 154, protein: 12.0, fat: 11.0, carbs: 1.5 },
  ];

  let totalEntries = 0;

  for (let i = 0; i < userIds.length; i++) {
    const uid = userIds[i];
    // Each user gets 3-6 days of entries
    const daysToFill = 4 + Math.floor(Math.random() * 3);
    for (let d = 0; d < daysToFill; d++) {
      const date = new Date();
      date.setDate(date.getDate() - d);
      const dateStr = date.toISOString().split('T')[0];
      const entriesCount = 2 + Math.floor(Math.random() * 4); // 2-5 entries per day

      for (let e = 0; e < entriesCount; e++) {
        const food = foods[Math.floor(Math.random() * foods.length)];
        const factor = food.weight / 100;
        await db.insert(schema.foodLogs).values({
          userId: uid,
          logDate: dateStr,
          foodName: food.name,
          weightG: food.weight,
          kcal: Math.round(food.kcal * factor * 10) / 10,
          proteinG: Math.round(food.protein * factor * 10) / 10,
          carbsG: Math.round(food.carbs * factor * 10) / 10,
          fatG: Math.round(food.fat * factor * 10) / 10,
          source: Math.random() > 0.7 ? 'ai' : 'manual',
          createdAt: now,
        });
        totalEntries++;
      }
    }
  }

  // ── Workouts for test users ────────────────────────────────
  const exercises = [
    { type: 'Бег', duration: 30, kcal: 250 },
    { type: 'Велосипед', duration: 45, kcal: 350 },
    { type: 'Силовая', duration: 40, kcal: 200 },
  ];

  let totalWorkouts = 0;
  for (const uid of userIds) {
    const workoutCount = 1 + Math.floor(Math.random() * 3);
    for (let w = 0; w < workoutCount; w++) {
      const date = new Date();
      date.setDate(date.getDate() - Math.floor(Math.random() * 7));
      const ex = exercises[Math.floor(Math.random() * exercises.length)];
      await db.insert(schema.workouts).values({
        userId: uid,
        logDate: date.toISOString().split('T')[0],
        exerciseType: ex.type,
        durationMinutes: ex.duration,
        kcalBurned: ex.kcal,
        createdAt: now,
      });
      totalWorkouts++;
    }
  }

  // ── Steps for test users ───────────────────────────────────
  let totalSteps = 0;
  for (const uid of userIds) {
    const dayCount = 3 + Math.floor(Math.random() * 5);
    for (let d = 0; d < dayCount; d++) {
      const date = new Date();
      date.setDate(date.getDate() - d);
      const steps = 4000 + Math.floor(Math.random() * 8000);
      const kcalBurned = Math.round(steps * 0.04 * 10) / 10;

      // Upsert
      const existing = await db.select()
        .from(schema.stepsLogs)
        .where(and(
          eq(schema.stepsLogs.userId, uid),
          eq(schema.stepsLogs.logDate, date.toISOString().split('T')[0])
        ))
        .limit(1);

      if (existing.length > 0) {
        await db.update(schema.stepsLogs)
          .set({ steps, kcalBurned })
          .where(eq(schema.stepsLogs.id, existing[0].id));
      } else {
        await db.insert(schema.stepsLogs).values({
          userId: uid,
          logDate: date.toISOString().split('T')[0],
          steps,
          kcalBurned,
          createdAt: now,
        });
      }
      totalSteps++;
    }
  }

  // ── Friendships ────────────────────────────────────────────
  // Ivan (public, idx=0) <-> Maria (public, idx=1) — friends
  // Elena (friends-only, idx=3) <-> Ivan — friends
  // Alex (private, idx=2) — no friends
  // Dmitry (public, idx=4) <-> Ivan, Maria, Elena — friends

  const friendships = [
    { requesterIdx: 0, targetIdx: 1, status: 'accepted' },
    { requesterIdx: 1, targetIdx: 0, status: 'accepted' },
    { requesterIdx: 3, targetIdx: 0, status: 'accepted' },
    { requesterIdx: 0, targetIdx: 3, status: 'accepted' },
    { requesterIdx: 4, targetIdx: 0, status: 'accepted' },
    { requesterIdx: 4, targetIdx: 1, status: 'accepted' },
    { requesterIdx: 4, targetIdx: 3, status: 'accepted' },
  ];

  for (const f of friendships) {
    const rId = userIds[f.requesterIdx];
    const tId = userIds[f.targetIdx];

    const existing = await db.select()
      .from(schema.friends)
      .where(and(
        eq(schema.friends.requesterId, rId),
        eq(schema.friends.targetId, tId)
      ))
      .limit(1);

    if (existing.length === 0) {
      await db.insert(schema.friends).values({
        requesterId: rId,
        targetId: tId,
        status: f.status,
        createdAt: now,
      });
    }
  }

  persistDatabase();
  logger.info(`Seed complete! Created:`);
  logger.info(`  - ${testUsers.length} test users`);
  logger.info(`  - ${totalEntries} food entries`);
  logger.info(`  - ${totalWorkouts} workout entries`);
  logger.info(`  - ${totalSteps} steps log entries`);
  logger.info(`  - ${friendships.length} friend relationships`);
}

seed().catch(err => {
  logger.error('Seed failed:', err);
  process.exit(1);
});
