import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, serverTimestamp } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Comprehensive logging for initialization
console.log("[Firebase] Initializing with config keys:", 
  Object.keys(firebaseConfig).filter(k => !!firebaseConfig[k])
);

// Basic validation check
const isConfigValid = firebaseConfig.apiKey && firebaseConfig.apiKey !== "placeholder_api_key";
if (!isConfigValid) {
  console.error("[Firebase] Invalid Configuration detected. Please check your environment variables.");
}

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

// CONFIGURATION: Set your Firebase Functions region here (default is us-central1)
const FIREBASE_REGION = "us-central1"; 

// Use the Cloud Function URL for submissions (resilient to streaming issues)
const SUBMIT_URL = `https://${FIREBASE_REGION}-${firebaseConfig.projectId}.cloudfunctions.net/submitSurvey`;

console.log(`[Firebase] Submission Gateway configured for: ${SUBMIT_URL}`);

/**
 * Saves a survey response via high-efficiency HTTPS Cloud Function
 * @param {Object} data - The survey response data
 * @returns {Promise<string>} - The document ID of the saved response
 */
export const saveResponse = async (data) => {
  const startTime = Date.now();
  console.log(`[Network] Initiating POST to: ${SUBMIT_URL}`);
  console.log("[Network] Payload summary:", { 
    gender: data.gender, 
    age: data.age_range,
    qCount: Object.keys(data).length 
  });

  if (!isConfigValid) {
    throw new Error("Firebase configuration is invalid or missing.");
  }

  try {
    const response = await fetch(SUBMIT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    const duration = Date.now() - startTime;
    console.log(`[Network] Server responded with status: ${response.status} (${duration}ms)`);

    const result = await response.json();

    if (!response.ok) {
      console.error("[Network] Server returned error:", result);
      throw new Error(result.message || result.error || "Server failed to process submission");
    }

    console.log(`[Network] Submission successful! Server ID: ${result.id}`);
    return result.id;

  } catch (error) {
    const duration = Date.now() - startTime;
    console.error(`[Network Error] Request failed after ${duration}ms:`, {
      name: error.name,
      message: error.message
    });
    
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      console.error("[Network Hint] This might be a CORS issue or the Cloud Function isn't deployed yet.");
    }
    
    throw error;
  }
};

