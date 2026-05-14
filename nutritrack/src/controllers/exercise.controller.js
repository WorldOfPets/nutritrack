const exerciseService = require('../services/exercise.service');

/**
 * POST /api/exercise/workout
 * Add a workout entry.
 */
async function addWorkout(req, res, next) {
  try {
    const entry = await exerciseService.createWorkout(req.user.id, req.body);
    res.status(201).json({ success: true, entry });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/exercise/workout/:date
 * Get workouts for a specific date.
 */
async function getWorkouts(req, res, next) {
  try {
    const entries = await exerciseService.getWorkoutsByDate(req.user.id, req.params.date);
    const totals = await exerciseService.getWorkoutBurnTotal(req.user.id, req.params.date);
    res.json({ date: req.params.date, entries, totals });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/exercise/workout/:id
 * Delete a workout entry.
 */
async function deleteWorkout(req, res, next) {
  try {
    await exerciseService.deleteWorkout(req.params.id, req.user.id);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/exercise/steps
 * Set daily step count.
 */
async function setSteps(req, res, next) {
  try {
    const entry = await exerciseService.setSteps(req.user.id, req.body);
    res.status(200).json({ success: true, entry });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/exercise/steps/:date
 * Get steps for a specific date.
 */
async function getSteps(req, res, next) {
  try {
    const entry = await exerciseService.getStepsByDate(req.user.id, req.params.date);
    res.json({ date: req.params.date, entry });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/exercise/deficit/:date
 * Get deficit data (consumed vs burned) for a date.
 */
async function getDeficit(req, res, next) {
  try {
    const data = await exerciseService.getDailyDeficitData(req.user.id, req.params.date);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

module.exports = { addWorkout, getWorkouts, deleteWorkout, setSteps, getSteps, getDeficit };
