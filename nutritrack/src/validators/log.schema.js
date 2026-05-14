const { z } = require('zod');

const logEntrySchema = z.object({
  foodName: z.string().min(1).max(200),
  weightG: z.number().min(1).max(50000),
  kcalPer100g: z.number().min(0).max(9000),
  proteinPer100g: z.number().min(0).max(1000),
  carbsPer100g: z.number().min(0).max(1000),
  fatPer100g: z.number().min(0).max(1000),
  logDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  imageHash: z.string().optional(),
  source: z.enum(['ai', 'manual']).optional(),
});

module.exports = { logEntrySchema };
