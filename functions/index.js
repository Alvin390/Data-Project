const { onRequest } = require("firebase-functions/v2/https");
const { onSchedule } = require("firebase-functions/v2/scheduler");

/**
 * Resilient HTTPS endpoint for survey submissions.
 * Optimized for speed (< 1s) and v2 architecture.
 */
exports.submitSurvey = onRequest({ cors: true }, async (req, res) => {
  // Move all heavy imports and initialization inside the handler
  const admin = require("firebase-admin");
  
  if (admin.apps.length === 0) {
    admin.initializeApp();
  }

  const startTime = Date.now();
  console.log("[submitSurvey] Request received:", {
    method: req.method,
    ip: req.ip
  });

  if (req.method !== "POST") {
    console.warn("[submitSurvey] Invalid method:", req.method);
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const data = req.body;
    
    if (!data || !data.gender || !data.age_range) {
      console.error("[submitSurvey] Validation failed - missing fields:", data);
      return res.status(400).json({ error: "Invalid survey data" });
    }

    console.log("[submitSurvey] Payload validated. Writing to Firestore...");

    const db = admin.firestore();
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
    console.error("[submitSurvey] Internal Error:", error);
    return res.status(500).json({
      error: "Internal Server Error",
      message: error.message
    });
  }
});

/**
 * Daily scheduled analysis using Gemini AI (v2 API).
 */
exports.dailyAnalysis = onSchedule({
  schedule: "0 3 * * *",
  timeZone: "Africa/Nairobi",
  memory: "1GiB", // Give the AI processing some breathing room
  timeoutSeconds: 300
}, async (event) => {
  console.log("Starting daily analysis...");
  
  const admin = require("firebase-admin");
  const { aggregateResponses } = require("./dataAggregator");
  const { callGemini } = require("./geminiService");

  if (admin.apps.length === 0) {
    admin.initializeApp();
  }
  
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

    const p1 = `
      You are a statistical analyst. Analyze this survey data about gender attitudes in Kenya.
      DATA: ${dataString}
      OUTPUT: JSON with summary_statistics, cross_tabs, and notable_patterns.
    `;

    const p2 = `
      You are a social researcher. Identify themes in this data.
      DATA: ${dataString}
      GUIDELINES: Compare gender perspectives, age variations, and media influence.
      OUTPUT: Structured text with Primary Patterns, Gender Differences, and Kenya-specific findings.
    `;

    const p3 = `
      Generate 3 hypotheses explaining why negative sentiment toward men might be increasing based on this data.
      DATA: ${dataString}
      OUTPUT: Ranked list with Confidence Level, Supporting Evidence, and Mechanism.
    `;

    const [res1, res2, res3] = await Promise.all([
      callGemini(p1, "FAST"),
      callGemini(p2, "FAST"),
      callGemini(p3, "FAST")
    ]);

    const p4 = `
      You are writing an academic-style research report for a public audience. Your goal is to answer the research question while maintaining scientific rigor and acknowledging uncertainty.

      RESEARCH QUESTION:
      "Why has public criticism of men as a group become more socially acceptable, and what factors drive this phenomenon?"

      DATA:
      ${dataString}

      PREVIOUS ANALYSIS:
      - Statistical Summary: ${res1.text}
      - Thematic Patterns: ${res2.text}
      - Hypotheses: ${res3.text}

      INSTRUCTIONS:
      Write a comprehensive report (1500-2000 words) structured exactly as follows:
      1. Executive Summary (2-3 paragraphs)
      2. Methodology (Survey Design, Sample Characteristics, Limitations)
      3. Key Findings (Social Acceptability of Criticism, Perceived Causes, Media Influence, Generational Divide, Ideological Predictors)
      4. Interpretation & Hypotheses (Primary Hypothesis, Secondary Factors, Kenya-Specific Context, Why is it acceptable ?)
      5. Discussion (Mechanisms of Acceptability, Gender Perception Gaps, Role of Discourse)
      6. Limitations and Uncertainties
      7. Conclusions & Implications

      TONE GUIDELINES:
      - Objective and evidence-based. Cite specific percentages and correlation values from the data.
      - Avoid moral judgment. Use academic language but stay accessible.
      - Present multiple interpretations where data is ambiguous.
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