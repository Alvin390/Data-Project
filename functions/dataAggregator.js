/**
 * Aggregates raw survey responses into a statistical summary for the AI.
 * This runs server-side to prepare data for prompts.
 * 
 * @param {Array} responses - Array of response documents from Firestore
 * @returns {Object} Structured summary data
 */
function aggregateResponses(responses) {
  if (!responses || responses.length === 0) {
    throw new Error("No responses to aggregate");
  }

  const total = responses.length;
  
  // Initialize counters
  const gender = {};
  const age = {};
  const location = {};
  const education = {};
  const ideology = {};
  const q15_rankings = {};
  
  // Likert sums for averages
  const questionSums = {};
  const questionCounts = {};
  
  // Cross-tabulation storage
  const genderByQuestion = { Male: {}, Female: {} };
  const ageByQuestion = {}; // Dynamic keys

  responses.forEach(r => {
    // Demographics
    if (r.gender) gender[r.gender] = (gender[r.gender] || 0) + 1;
    if (r.age_range) age[r.age_range] = (age[r.age_range] || 0) + 1;
    if (r.location) location[r.location] = (location[r.location] || 0) + 1;
    if (r.education) education[r.education] = (education[r.education] || 0) + 1;
    if (r.ideology) ideology[r.ideology] = (ideology[r.ideology] || 0) + 1;
    
    // Q15 Ranking
    if (r.q15) q15_rankings[r.q15] = (q15_rankings[r.q15] || 0) + 1;

    // Process Likert Questions (Q6-Q12)
    for (let i = 6; i <= 12; i++) {
      const qKey = `q${i}`;
      const val = r[qKey];
      
      if (typeof val === 'number') {
        // Global sums
        questionSums[qKey] = (questionSums[qKey] || 0) + val;
        questionCounts[qKey] = (questionCounts[qKey] || 0) + 1;

        // Gender Cross-tab
        if (r.gender === 'Male' || r.gender === 'Female') {
          if (!genderByQuestion[r.gender][qKey]) genderByQuestion[r.gender][qKey] = { sum: 0, count: 0 };
          genderByQuestion[r.gender][qKey].sum += val;
          genderByQuestion[r.gender][qKey].count += 1;
        }

        // Age Cross-tab
        if (r.age_range) {
          if (!ageByQuestion[r.age_range]) ageByQuestion[r.age_range] = {};
          if (!ageByQuestion[r.age_range][qKey]) ageByQuestion[r.age_range][qKey] = { sum: 0, count: 0 };
          ageByQuestion[r.age_range][qKey].sum += val;
          ageByQuestion[r.age_range][qKey].count += 1;
        }
      }
    }
  });

  // Calculate Averages
  const questionStats = {};
  Object.keys(questionSums).forEach(qKey => {
    questionStats[qKey] = {
      avg: Number((questionSums[qKey] / questionCounts[qKey]).toFixed(2)),
      count: questionCounts[qKey]
    };
  });

  // Calculate Gender Averages
  const genderStats = { Male: {}, Female: {} };
  ['Male', 'Female'].forEach(g => {
    Object.keys(genderByQuestion[g]).forEach(qKey => {
      const data = genderByQuestion[g][qKey];
      genderStats[g][qKey] = Number((data.sum / data.count).toFixed(2));
    });
  });

  // Calculate Age Averages
  const ageStats = {};
  Object.keys(ageByQuestion).forEach(ageGroup => {
    ageStats[ageGroup] = {};
    Object.keys(ageByQuestion[ageGroup]).forEach(qKey => {
      const data = ageByQuestion[ageGroup][qKey];
      ageStats[ageGroup][qKey] = Number((data.sum / data.count).toFixed(2));
    });
  });

  // Calculate Correlations (Basic Pearson for key pairs)
  // Focusing on Q13 (Media) vs Q9 (Acceptability) as per plan
  const correlations = calculateCorrelations(responses);

  return {
    total,
    demographics: { gender, age, location, education, ideology },
    questionStats,
    genderStats,
    ageStats,
    q15_rankings,
    correlations
  };
}

function calculateCorrelations(responses) {
  // Map frequency text to numbers for correlation
  const mediaMap = {
    'Rarely or never': 1,
    'Occasionally (once a month)': 2,
    'Often (once a week)': 3,
    'Very often (multiple times per week)': 4,
    'Daily': 5
  };

  const pairs = [];
  
  // Example: Q13 vs Q9
  const n = responses.length;
  if (n < 2) return [];

  const x = [], y = [];
  responses.forEach(r => {
    if (mediaMap[r.q13] && typeof r.q9 === 'number') {
      x.push(mediaMap[r.q13]);
      y.push(r.q9);
    }
  });

  // Calculate r
  if (x.length > 1) {
    const r = pearson(x, y);
    pairs.push({ q1: 'q13 (Media)', q2: 'q9 (Acceptability)', r });
  }

  return pairs;
}

function pearson(x, y) {
  const n = x.length;
  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
  const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);
  const sumY2 = y.reduce((sum, yi) => sum + yi * yi, 0);

  const numerator = (n * sumXY) - (sumX * sumY);
  const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));

  return denominator === 0 ? 0 : Number((numerator / denominator).toFixed(2));
}

module.exports = { aggregateResponses };
