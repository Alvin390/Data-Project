const { onRequest } = require("firebase-functions/v2/https");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const admin = require("firebase-admin");

// Initialize Admin SDK at the top level for better persistence
// We explicitly set the projectId to resolve the "NOT_FOUND" error
if (admin.apps.length === 0) {
  admin.initializeApp({
    projectId: "kenya-survey-57279"
  });
}

/**
 * Resilient HTTPS endpoint for survey submissions.
 */
exports.submitSurvey = onRequest({ cors: true }, async (req, res) => {
  const startTime = Date.now();
  console.log(`[submitSurvey] Request received. Project: ${admin.app().options.projectId}`);

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const data = req.body;
    
    if (!data || !data.gender || !data.age_range) {
      console.error("[submitSurvey] Validation failed - missing fields");
      return res.status(400).json({ error: "Invalid survey data" });
    }

    const db = admin.firestore();
    
    // Explicitly reference the default database if needed, 
    // though the Admin SDK usually handles this via projectId
    const docRef = await db.collection("responses").add({
      ...data,
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
      server_received_at: new Date().toISOString()
    });

    const duration = Date.now() - startTime;
    console.log(`[submitSurvey] Success! ID: ${docRef.id} (${duration}ms)`);

    return res.status(200).json({
      success: true,
      id: docRef.id,
      duration_ms: duration
    });

  } catch (error) {
    console.error("[submitSurvey] Internal Error Detail:", {
      message: error.message,
      stack: error.stack,
      code: error.code
    });
    
    return res.status(500).json({
      error: "Internal Server Error",
      message: error.message,
      code: error.code
    });
  }
});

/**
 * Daily scheduled analysis using Gemini AI.
 */
exports.dailyAnalysis = onSchedule({
  schedule: "0 3 * * *",
  timeZone: "Africa/Nairobi",
  memory: "1GiB",
  timeoutSeconds: 300
}, async (event) => {
  console.log("Starting daily analysis...");
  
  const { aggregateResponses } = require("./dataAggregator");
  const { callGemini } = require("./geminiService");
  const db = admin.firestore();

  try {
    const snapshot = await db.collection("responses").get();
    if (snapshot.empty) {
      console.log("No responses found.");
      return;
    }

    const responses = snapshot.docs.map(doc => doc.data());
    const aggregatedData = aggregateResponses(responses);
    const dataString = JSON.stringify(aggregatedData, null, 2);

    // Prompt 1: Statistical Summary (Original Plan Version)
    const p1 = `
      You are a statistical analyst for social science research. 
      You must be objective, precise, and avoid speculation.

      TASK: Analyze the following survey data and provide a statistical summary.

      DATA:
      ${dataString}
      Total responses: ${responses.length}

      QUESTIONS FOR REFERENCE:
      Q1: Age (18-24, 25-34, 35-44, 45+)
      Q2: Gender (male, female, prefer-not)
      Q3: Location (urban-kenya, rural-kenya, outside)
      Q4: Education (secondary, college, university, postgraduate)
      Q5: Ideology (traditional, mixed, progressive, prefer-not)
      Q6-Q12: Likert scale (1=Strongly Disagree, 5=Strongly Agree)
        Q6: Society re-evaluating men's role
        Q7: Social media criticism of gender roles
        Q8: Criticism justified by historical factors
        Q9: Safer to criticize men than women
        Q10: Men struggling with changing expectations
        Q11: Criticism targets behaviors not groups
        Q12: Gender discussions polarized
      Q13: Media exposure (rarely, occasionally, often, very-often, daily)
      Q14: Scenario interpretation (fair, vague-acceptable, unhelpful, unfair)
      Q15: Main factor (economic, western-media, lack-communication, power-imbalance, activism, changing-expectations)
      Q16: Repeat participation (yes, no, not-sure)

      OUTPUT REQUIREMENTS:
      1. Response distribution for each question (percentages rounded to 1 decimal)
      2. Cross-tabulations:
         - Gender × each Likert question (average scores)
         - Age × each Likert question (average scores)
         - Ideology × Q9 (safer to criticize men)
         - Location × Q15 (main factor)
      3. Identify correlations with |r| > 0.3 between questions
      4. Notable patterns (e.g., "Progressive ideology strongly predicts higher Q9 scores")
      5. DO NOT claim statistical significance unless sample size > 200 AND you calculate p-values
      6. Flag any data quality issues (e.g., suspicious patterns, low variance)

      FORMAT: Return as structured JSON with sections:
      {
        "total_responses": number,
        "demographics": {...},
        "question_distributions": {...},
        "cross_tabs": {...},
        "correlations": [...],
        "notable_patterns": [...],
        "data_quality_notes": "..."
      }
    `;

    // Prompt 2: Thematic Analysis (Original Plan Version)
    const p2 = `
      You are a social science researcher analyzing survey data about 
      gender attitudes in Kenya. Your role is to identify themes and 
      patterns WITHOUT imposing your own worldview.

      TASK: Identify thematic patterns in the data.

      DATA:
      ${dataString}

      ANALYSIS GUIDELINES:
      1. Identify which factors (from Q15) are most blamed for gender tension
      2. Compare male vs. female perspectives:
         - Do they blame different things?
         - Are their attitude scores (Q6-Q12) significantly different?
         - How do they differ on Q9 (social acceptability)?
      3. Analyze age-based variations:
         - Do younger respondents show different patterns?
         - Is there generational divide on Q7 (social media influence)?
      4. Media consumption correlation:
         - Does Q13 (media exposure) predict Q9 or Q12?
         - Are heavy media consumers more polarized?
      5. Kenya-specific observations:
         - Urban vs. rural differences
         - How does education level affect responses?
         - Economic context (Q15: economic stress)
      6. Identify internal contradictions:
         - Do people who say criticism is justified (Q8) also say it's safer (Q9)?
         - Does Q11 (specific behaviors) conflict with Q9 (group criticism)?

      OUTPUT FORMAT:
      Return structured sections:

      **PRIMARY PATTERNS:**
      - [List 3-5 strongest patterns with data support]

      **GENDER DIFFERENCES:**
      - [How men and women diverge on key questions]

      **AGE CORRELATIONS:**
      - [Generational effects]

      **MEDIA INFLUENCE:**
      - [Relationship between Q13 and attitudes]

      **KENYA-SPECIFIC FINDINGS:**
      - [Urban/rural, economic context]

      **INTERNAL CONTRADICTIONS:**
      - [Logical tensions in responses]

      **ALTERNATIVE EXPLANATIONS:**
      - [Other ways to interpret these patterns]

      Be precise. Cite specific question numbers and percentages.
    `;

    // Prompt 3: Hypothesis Generation (Original Plan Version)
    const p3 = `
      You are a research methodologist. Based on the survey data 
      provided, generate testable hypotheses about why negative 
      sentiment toward men has become more socially acceptable.

      DATA:
      ${dataString}

      PREVIOUS ANALYSIS:
      - Stats summary results: (Refer to previous prompt results)
      - Thematic analysis results: (Refer to previous prompt results)

      TASK: Generate 3-5 hypotheses ranked by strength of evidence.

      HYPOTHESIS CRITERIA:
      - Must be testable with the available data
      - Must explain a significant portion of variance
      - Should account for demographic differences
      - Must acknowledge limitations

      For each hypothesis, provide:

      **HYPOTHESIS [Number]:** [Clear statement]

      **CONFIDENCE LEVEL:** [High / Medium / Low]

      **SUPPORTING EVIDENCE:**
      - [Data point 1: e.g., "Q13 × Q9 correlation = 0.67"]
      - [Data point 2: e.g., "78% of daily media consumers scored Q9 ≥ 4"]
      - [Cross-tab finding: e.g., "Progressive ideology predicts 1.2 point increase on Q9"]

      **MECHANISM:**
      [Explain WHY this factor causes the outcome]

      **ALTERNATIVE EXPLANATIONS:**
      - [Confounding variable 1]
      - [Selection bias consideration]
      - [Reverse causality possibility]

      **ADDITIONAL DATA NEEDED:**
      [What would strengthen or refute this hypothesis]
    `;

    const [res1, res2, res3] = await Promise.all([
      callGemini(p1, "FAST"),
      callGemini(p2, "FAST"),
      callGemini(p3, "FAST")
    ]);

    const p4 = `
      Write a comprehensive 1500-word research report "Understanding Attitudes Toward Men in Kenya".
      DATA: ${dataString}
      STATS: ${res1.text}
      THEMES: ${res2.text}
      HYPOTHESES: ${res3.text}
      STRUCTURE: Exec Summary, Methodology, Findings, Interpretation, Discussion, Limitations, Conclusion.
      TONE: Academic and data-driven.
    `;

    const res4 = await callGemini(p4, "PRO");

    const resultDoc = {
      analysis_date: admin.firestore.Timestamp.now(),
      total_responses: responses.length,
      aggregated_data: aggregatedData,
      summary_json: res1.text,
      thematic_analysis: res2.text,
      hypotheses: res3.text,
      final_report: res4.text,
      model_version: "gemini-2.0-flash-exp",
      processing_status: "success"
    };

    const dateId = new Date().toISOString().split('T')[0];
    await db.collection("analysis_results").doc(dateId).set(resultDoc);
    console.log(`Analysis complete for ${dateId}`);

  } catch (error) {
    console.error("Analysis failed:", error);
  }
});
