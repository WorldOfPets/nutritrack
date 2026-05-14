const { z } = require('zod');

const friendRequestSchema = z.object({
  targetId: z.number().int().positive(),
});

const friendRespondSchema = z.object({
  friendshipId: z.number().int().positive(),
  status: z.enum(['accepted', 'declined']),
});

module.exports = { friendRequestSchema, friendRespondSchema };
