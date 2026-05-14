const friendsService = require('../services/friends.service');

/**
 * GET /api/friends
 * List friends and pending requests.
 */
async function list(req, res, next) {
  try {
    const friendsList = await friendsService.getFriendsList(req.user.id);
    const pendingRequests = await friendsService.getPendingRequests(req.user.id);
    res.json({ friends: friendsList, pendingRequests });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/friends/search?q=...
 * Search users by name or email.
 */
async function search(req, res, next) {
  try {
    const query = req.query.q || '';
    if (query.length < 2) {
      return res.json({ users: [] });
    }
    const users = await friendsService.searchUsers(query, req.user.id);
    res.json({ users });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/friends/request
 * Send a friend request.
 */
async function sendRequest(req, res, next) {
  try {
    const result = await friendsService.sendRequest(req.user.id, req.validatedData.targetId);
    res.status(201).json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/friends/respond
 * Accept or decline a friend request.
 */
async function respond(req, res, next) {
  try {
    const result = await friendsService.respondToRequest(
      req.validatedData.friendshipId,
      req.user.id,
      req.validatedData.status
    );
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/friends/:id
 * Remove a friend or cancel a request.
 */
async function remove(req, res, next) {
  try {
    await friendsService.removeFriend(req.params.id, req.user.id);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, search, sendRequest, respond, remove };
