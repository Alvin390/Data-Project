const { GoogleGenerativeAI } = require("@google/generative-ai");

let genAI;

const MODELS = {
  FAST: "gemini-2.0-flash-exp",    
  PRO: "gemini-2.0-pro-exp"        
};

const SAFETY_SETTINGS = [
  {
    category: "HARM_CATEGORY_HARASSMENT",
    threshold: "BLOCK_NONE"  
  },
  {
    category: "HARM_CATEGORY_HATE_SPEECH",
    threshold: "BLOCK_NONE"
  },
  {
    category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
    threshold: "BLOCK_NONE"
  },
  {
    category: "HARM_CATEGORY_DANGEROUS_CONTENT",
    threshold: "BLOCK_NONE"
  }
];

/**
 * Calls the Gemini API with exponential backoff for retries
 * @param {string} prompt - The prompt to send
 * @param {string} modelType - "FAST" or "PRO"
 * @param {number} maxRetries - Maximum number of retries
 * @returns {Promise<object>} - { success, text, tokensUsed, elapsedMs }
 */
async function callGemini(prompt, modelType = "FAST", maxRetries = 3) {
  // Lazy initialization of Gemini client
  if (!genAI) {
    if (!process.env.GEMINI_API_KEY) {
      console.error("Missing GEMINI_API_KEY environment variable");
      return { success: false, error: "Missing API Key" };
    }
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }

  const modelName = MODELS[modelType] || MODELS.FAST;
  const model = genAI.getGenerativeModel({
    model: modelName,
    safetySettings: SAFETY_SETTINGS,
    generationConfig: {
      temperature: 0.3,
      topK: 40,
      topP: 0.95,
      maxOutputTokens: 8192
    }
  });

  let lastError;

  for (let i = 0; i <= maxRetries; i++) {
    const startTime = Date.now();
    try {
      if (i > 0) {
        console.log(`Retry attempt ${i} for model ${modelName}...`);
      }

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      const elapsed = Date.now() - startTime;

      return {
        success: true,
        text: text,
        tokensUsed: response.usageMetadata?.totalTokenCount || 0,
        elapsedMs: elapsed
      };

    } catch (error) {
      lastError = error;
      console.error(`Gemini API error (attempt ${i + 1}):`, error.message);
      
      const elapsed = Date.now() - startTime;
      
      if (error.message.includes("API key not valid") || error.message.includes("403")) {
        return { success: false, error: error.message, elapsedMs: elapsed };
      }

      if (i < maxRetries) {
        const delay = Math.pow(2, i) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
      } else {
        return { success: false, error: error.message, elapsedMs: elapsed };
      }
    }
  }
}

module.exports = { callGemini };