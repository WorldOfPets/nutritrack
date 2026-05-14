const express = require('express');
const router = express.Router();
const friendsController = require('../controllers/friends.controller');
const { requireAuth } = require('../middleware/requireAuth');
const { validate } = require('../middleware/validate');
const { friendRequestSchema, friendRespondSchema } = require('../validators/friends.schema');

// List friends + requests
router.get('/', requireAuth, friendsController.list);

// Search users
router.get('/search', requireAuth, friendsController.search);

// Send friend request
router.post('/request', requireAuth, validate(friendRequestSchema), friendsController.sendRequest);

// Respond to a friend request
router.post('/respond', requireAuth, validate(friendRespondSchema), friendsController.respond);

// Remove/unfriend
router.delete('/:id', requireAuth, friendsController.remove);

module.exports = router;
