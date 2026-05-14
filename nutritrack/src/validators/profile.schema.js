const { z } = require('zod');

const profileUpdateSchema = z.object({
  gender: z.enum(['m', 'f', 'other']).optional(),
  weightKg: z.number().min(20).max(500).optional(),
  heightCm: z.number().min(50).max(300).optional(),
  birthYear: z.number().int().min(1900).max(new Date().getFullYear()).optional(),
  activityFactor: z.number().min(1.0).max(2.5).optional(),
  deficitPercent: z.number().int().min(0).max(30).optional(),
  privacySetting: z.enum(['public', 'friends', 'private']).optional(),
});

module.exports = { profileUpdateSchema };
