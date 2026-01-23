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

/**
 * Saves a survey response to Firestore with detailed logging
 * @param {Object} data - The survey response data
 * @returns {Promise<string>} - The document ID of the saved response
 */
export const saveResponse = async (data) => {
  console.log("[Firebase] Attempting to save response...", { 
    gender: data.gender, 
    age: data.age_range,
    session: data.session_id 
  });

  if (!isConfigValid) {
    const error = new Error("Firebase configuration is invalid or missing.");
    console.error("[Firebase] Save failed:", error.message);
    throw error;
  }

  try {
    const startTime = Date.now();
    const docRef = await addDoc(collection(db, "responses"), {
      ...data,
      timestamp: serverTimestamp()
    });
    
    const duration = Date.now() - startTime;
    console.log(`[Firebase] Save successful! ID: ${docRef.id} (${duration}ms)`);
    return docRef.id;
  } catch (error) {
    console.error("[Firebase] Error adding document:", {
      code: error.code,
      message: error.message,
      stack: error.stack
    });
    
    // Provide user-friendly hints for common Firebase errors
    if (error.code === 'permission-denied') {
      console.error("[Firebase Hint] Check your Firestore Security Rules!");
    } else if (error.code === 'unavailable') {
      console.error("[Firebase Hint] Network is offline or service is currently unavailable.");
    }
    
    throw error;
  }
};

