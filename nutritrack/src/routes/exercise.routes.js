const express = require('express');
const router = express.Router();
const exerciseController = require('../controllers/exercise.controller');
const { requireAuth } = require('../middleware/requireAuth');

// Workout routes
router.post('/workout', requireAuth, exerciseController.addWorkout);
router.get('/workout/:date', requireAuth, exerciseController.getWorkouts);
router.delete('/workout/:id', requireAuth, exerciseController.deleteWorkout);

// Steps routes
router.post('/steps', requireAuth, exerciseController.setSteps);
router.get('/steps/:date', requireAuth, exerciseController.getSteps);

// Deficit data
router.get('/deficit/:date', requireAuth, exerciseController.getDeficit);

// Monthly summary
router.get('/monthly/:year/:month', requireAuth, exerciseController.getMonthlySummary);

module.exports = router;
