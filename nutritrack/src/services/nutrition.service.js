/**
 * Mifflin-St Jeor equation for Basal Metabolic Rate (BMR).
 * @param {'m'|'f'|'other'} gender
 * @param {number} weightKg - Weight in kilograms
 * @param {number} heightCm - Height in centimeters
 * @param {number} age - Age in years
 * @returns {number} BMR in kcal/day
 */
function calculateBMR(gender, weightKg, heightCm, age) {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;

  switch (gender) {
    case 'm':
      return base + 5;
    case 'f':
      return base - 161;
    case 'other':
      // Average of male and female formulas
      return base + (5 - 161) / 2;
    default:
      return base;
  }
}

/**
 * Total Daily Energy Expenditure (TDEE) = BMR × activity factor.
 * @param {number} bmr
 * @param {number} activityFactor
 * @returns {number} TDEE in kcal/day
 */
function calculateTDEE(bmr, activityFactor) {
  return bmr * (activityFactor || 1.2);
}

/**
 * Calculate target calories with deficit.
 * @param {number} tdee - Total Daily Energy Expenditure
 * @param {number} deficitPercent - Deficit percentage (0-30)
 * @returns {number} Target calories in kcal/day
 */
function calculateTargetCalories(tdee, deficitPercent = 15) {
  const deficitFraction = (deficitPercent || 0) / 100;
  return tdee * (1 - deficitFraction);
}

/**
 * Calculate age from birth year.
 * @param {number} birthYear
 * @returns {number} Age in years
 */
function calculateAge(birthYear) {
  return new Date().getFullYear() - birthYear;
}

module.exports = { calculateBMR, calculateTDEE, calculateTargetCalories, calculateAge };
