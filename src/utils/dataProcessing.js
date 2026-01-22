/**
 * Aggregates demographic data from survey responses
 * @param {Array} responses - Array of response objects
 * @returns {Object} Aggregated counts for gender, age, location, education, ideology
 */
export const aggregateDemographics = (responses) => {
  if (!responses || responses.length === 0) return {};

  const initial = {
    gender: {},
    age_range: {},
    location: {},
    education: {},
    ideology: {}
  };

  return responses.reduce((acc, curr) => {
    // Gender
    acc.gender[curr.gender] = (acc.gender[curr.gender] || 0) + 1;
    // Age
    acc.age_range[curr.age_range] = (acc.age_range[curr.age_range] || 0) + 1;
    // Location
    acc.location[curr.location] = (acc.location[curr.location] || 0) + 1;
    // Education
    acc.education[curr.education] = (acc.education[curr.education] || 0) + 1;
    // Ideology
    acc.ideology[curr.ideology] = (acc.ideology[curr.ideology] || 0) + 1;
    
    return acc;
  }, initial);
};

/**
 * Calculates statistics for a specific question
 * @param {Array} responses - Array of response objects
 * @param {String} questionId - The ID of the question (e.g., 'q9')
 * @returns {Object} { avg, distribution, byGender }
 */
export const calculateQuestionStats = (responses, questionId) => {
  if (!responses || responses.length === 0) return null;

  // Filter out invalid responses for this question
  const validResponses = responses.filter(r => r[questionId] !== undefined && r[questionId] !== null);
  const count = validResponses.length;
  
  if (count === 0) return null;

  // Distribution
  const distribution = validResponses.reduce((acc, curr) => {
    const val = curr[questionId];
    acc[val] = (acc[val] || 0) + 1;
    return acc;
  }, {});

  // Calculate Average (only for numeric Likert scales)
  let avg = 0;
  const isNumeric = validResponses.every(r => typeof r[questionId] === 'number');
  
  if (isNumeric) {
    const sum = validResponses.reduce((acc, curr) => acc + curr[questionId], 0);
    avg = (sum / count).toFixed(1);
  }

  // Breakdown by Gender
  const byGender = validResponses.reduce((acc, curr) => {
    const g = curr.gender;
    if (!acc[g]) acc[g] = { sum: 0, count: 0, avg: 0 };
    
    if (typeof curr[questionId] === 'number') {
      acc[g].sum += curr[questionId];
      acc[g].count += 1;
      acc[g].avg = (acc[g].sum / acc[g].count).toFixed(1);
    }
    return acc;
  }, {});

  return {
    count,
    avg: Number(avg),
    distribution,
    byGender
  };
};

/**
 * Calculates Pearson correlation coefficient between two questions
 * @param {Array} responses - Array of response objects
 * @param {String} q1 - First question ID
 * @param {String} q2 - Second question ID
 * @returns {Number} r value between -1 and 1
 */
export const calculateCorrelation = (responses, q1, q2) => {
  const data = responses
    .filter(r => typeof r[q1] === 'number' && typeof r[q2] === 'number')
    .map(r => [r[q1], r[q2]]);

  const n = data.length;
  if (n < 2) return 0;

  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0, sumY2 = 0;

  for (let i = 0; i < n; i++) {
    const x = data[i][0];
    const y = data[i][1];
    
    sumX += x;
    sumY += y;
    sumXY += x * y;
    sumX2 += x * x;
    sumY2 += y * y;
  }

  const numerator = (n * sumXY) - (sumX * sumY);
  const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));

  if (denominator === 0) return 0;
  
  return Number((numerator / denominator).toFixed(2));
};

/**
 * Cross-tabulates a demographic variable with a question
 * @param {Array} responses - Array of response objects
 * @param {String} demographic - Demographic field (e.g., 'age_range')
 * @param {String} questionId - Question ID (e.g., 'q9')
 * @returns {Object} Average score per demographic group
 */
export const crossTabulate = (responses, demographic, questionId) => {
  const groups = {};

  responses.forEach(r => {
    const group = r[demographic];
    const val = r[questionId];

    if (!group || typeof val !== 'number') return;

    if (!groups[group]) groups[group] = { sum: 0, count: 0 };
    
    groups[group].sum += val;
    groups[group].count += 1;
  });

  const result = {};
  Object.keys(groups).forEach(key => {
    result[key] = Number((groups[key].sum / groups[key].count).toFixed(1));
  });

  return result;
};
