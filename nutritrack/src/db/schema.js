const { sqliteTable, text, integer, real, uniqueIndex, index, unique } = require('drizzle-orm/sqlite-core');

/**
 * Users table — stores user profile and body parameters.
 */
const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  yandexUid: text('yandex_uid').notNull().unique(),
  email: text('email'),
  name: text('name'),
  avatarUrl: text('avatar_url'),
  gender: text('gender', { enum: ['m', 'f', 'other'] }),
  weightKg: real('weight_kg'),
  heightCm: real('height_cm'),
  birthYear: integer('birth_year'),
  activityFactor: real('activity_factor').default(1.2),
  deficitPercent: integer('deficit_percent').default(15),
  privacySetting: text('privacy_setting', { enum: ['public', 'friends', 'private'] }).default('public'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
}, (table) => ({
  yandexUidIdx: uniqueIndex('idx_users_yandex_uid').on(table.yandexUid),
  emailIdx: index('idx_users_email').on(table.email),
}));

/**
 * Food logs table — stores each food entry for a user on a specific date.
 */
const foodLogs = sqliteTable('food_logs', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id),
  logDate: text('log_date').notNull(), // YYYY-MM-DD
  foodName: text('food_name').notNull(),
  weightG: real('weight_g').notNull(),
  kcal: real('kcal').notNull(),
  proteinG: real('protein_g').notNull(),
  carbsG: real('carbs_g').notNull(),
  fatG: real('fat_g').notNull(),
  imageHash: text('image_hash'),
  source: text('source', { enum: ['ai', 'manual'] }).default('manual'),
  createdAt: text('created_at').notNull(),
}, (table) => ({
  userDateIdx: index('idx_food_logs_user_date').on(table.userId, table.logDate),
}));

/**
 * Friends table — manages friend relationships and requests.
 */
const friends = sqliteTable('friends', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  requesterId: integer('requester_id').notNull().references(() => users.id),
  targetId: integer('target_id').notNull().references(() => users.id),
  status: text('status', { enum: ['pending', 'accepted', 'declined', 'blocked'] }).notNull().default('pending'),
  createdAt: text('created_at').notNull(),
}, (table) => ({
  requesterTargetIdx: uniqueIndex('idx_friends_requester_target').on(table.requesterId, table.targetId),
}));

/**
 * Analysis cache table — caches AI analysis results by image hash.
 */
const analysisCache = sqliteTable('analysis_cache', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  imageHash: text('image_hash').notNull().unique(),
  resultJson: text('result_json').notNull(),
  createdAt: text('created_at').notNull(),
}, (table) => ({
  hashIdx: uniqueIndex('idx_analysis_cache_hash').on(table.imageHash),
}));

/**
 * Workouts table — stores exercise entries for calorie deficit tracking.
 */
const workouts = sqliteTable('workouts', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id),
  logDate: text('log_date').notNull(),
  exerciseType: text('exercise_type').notNull(),
  durationMinutes: integer('duration_minutes').notNull(),
  kcalBurned: real('kcal_burned').notNull(),
  createdAt: text('created_at').notNull(),
}, (table) => ({
  userDateIdx: index('idx_workouts_user_date').on(table.userId, table.logDate),
}));

/**
 * Steps logs table — stores daily step count for calorie deficit tracking.
 */
const stepsLogs = sqliteTable('steps_logs', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id),
  logDate: text('log_date').notNull(),
  steps: integer('steps').notNull(),
  kcalBurned: real('kcal_burned').notNull(),
  createdAt: text('created_at').notNull(),
}, (table) => ({
  userDateIdx: uniqueIndex('idx_steps_logs_user_date').on(table.userId, table.logDate),
}));

module.exports = { users, foodLogs, friends, analysisCache, workouts, stepsLogs };
