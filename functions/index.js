const functions = require("firebase-functions");
const admin = require("firebase-admin");
const { aggregateResponses } = require("./dataAggregator");
const { callGemini } = require("./geminiService");

admin.initializeApp();
const db = admin.firestore();

exports.dailyAnalysis = functions.pubsub.schedule('0 3 * * *') // 3 AM Daily
  .timeZone('Africa/Nairobi')
  .onRun(async (context) => {
    console.log("Starting daily analysis...");

    try {
      // 1. Fetch Responses
      const snapshot = await db.collection("responses").get();
      if (snapshot.empty) {
        console.log("No responses found.");
        return null;
      }

      const responses = snapshot.docs.map(doc => doc.data());
      
      // 2. Aggregate Data
      const aggregatedData = aggregateResponses(responses);
      const dataString = JSON.stringify(aggregatedData, null, 2);

      // 3. Construct Prompts
      
      // Prompt 1: Statistical Summary
      const p1 = `
        You are a statistical analyst. Analyze this survey data about gender attitudes in Kenya.
        DATA: ${dataString}
        OUTPUT: JSON with summary_statistics, cross_tabs, and notable_patterns.
      `;

      // Prompt 2: Thematic Analysis
      const p2 = `
        You are a social researcher. Identify themes in this data.
        DATA: ${dataString}
        GUIDELINES: Compare gender perspectives, age variations, and media influence.
        OUTPUT: Structured text with Primary Patterns, Gender Differences, and Kenya-specific findings.
      `;

      // Prompt 3: Hypotheses
      const p3 = `
        Generate 3 hypotheses explaining why negative sentiment toward men might be increasing based on this data.
        DATA: ${dataString}
        OUTPUT: Ranked list with Confidence Level, Supporting Evidence, and Mechanism.
      `;

      // 4. Call Gemini (Parallel execution for speed)
      const [res1, res2, res3] = await Promise.all([
        callGemini(p1, "FAST"),
        callGemini(p2, "FAST"),
        callGemini(p3, "FAST")
      ]);

      // Prompt 4: Final Report (Depends on previous outputs)
      // We pass the raw data + the insights from previous steps
      const p4 = `
        Write a comprehensive 1500-word research report "Understanding Attitudes Toward Men in Kenya".
        DATA SUMMARY: ${dataString}
        INSIGHTS: 
        - Stats: ${res1.text}
        - Themes: ${res2.text}
        - Hypotheses: ${res3.text}
        
        STRUCTURE:
        1. Executive Summary
        2. Methodology
        3. Key Findings (Social Acceptability, Causes, Media Influence)
        4. Interpretation (Why has this become acceptable?)
        5. Limitations
        6. Conclusion
        
        TONE: Objective, academic, data-driven.
      `;

      const res4 = await callGemini(p4, "PRO"); // Use Pro model for long report

      // 5. Save Results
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

      // Use formatted date as ID (YYYY-MM-DD)
      const dateId = new Date().toISOString().split('T')[0];
      await db.collection("analysis_results").doc(dateId).set(resultDoc);

      console.log(`Analysis complete for ${dateId}`);
      return null;

    } catch (error) {
      console.error("Analysis failed:", error);
      return null;
    }
  });
