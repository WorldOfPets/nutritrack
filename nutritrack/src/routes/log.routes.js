const express = require('express');
const router = express.Router();
const logController = require('../controllers/log.controller');
const { requireAuth } = require('../middleware/requireAuth');
const { validate } = require('../middleware/validate');
const { logEntrySchema } = require('../validators/log.schema');

// Add a food log entry
router.post('/', requireAuth, validate(logEntrySchema), logController.create);

// Get entries for a specific date
router.get('/:date', requireAuth, logController.getByDate);

// Update an entry
router.put('/:id', requireAuth, validate(logEntrySchema), logController.update);

// Delete an entry
router.delete('/:id', requireAuth, logController.delete);

module.exports = router;
