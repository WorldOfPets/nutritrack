const { ValidationError } = require('../utils/errors');

/**
 * Middleware factory that validates request body against a Zod schema.
 * @param {import('zod').ZodSchema} schema - The Zod schema to validate against
 * @returns {Function} Express middleware
 */
function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return next(new ValidationError(errors.map((e) => `${e.field}: ${e.message}`).join(', ')));
    }
    req.validatedData = result.data;
    next();
  };
}

module.exports = { validate };
