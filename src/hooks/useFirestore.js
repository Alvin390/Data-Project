import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../utils/firebase';

/**
 * Custom hook to fetch data from a Firestore collection
 * @param {String} collectionName - Name of the collection
 * @param {Object} options - Query options (orderByField, orderDirection)
 * @returns {Object} { data, loading, error }
 */
const useFirestore = (collectionName, options = {}) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    console.log(`[Firestore] Setting up listener for: ${collectionName}`);
    setLoading(true);
    
    try {
      const collectionRef = collection(db, collectionName);
      
      let q = query(collectionRef);
      if (options.orderByField) {
        q = query(collectionRef, orderBy(options.orderByField, options.orderDirection || 'desc'));
      }

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const documents = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          timestamp: doc.data().timestamp?.toDate ? doc.data().timestamp.toDate() : doc.data().timestamp
        }));
        
        console.log(`[Firestore] Received update for ${collectionName}: ${documents.length} items`);
        setData(documents);
        setLoading(false);
      }, (err) => {
        console.error(`[Firestore Error] Fetching ${collectionName} failed:`, {
          code: err.code,
          message: err.message
        });
        
        if (err.code === 'permission-denied') {
          console.error(`[Firestore Hint] Read access denied for ${collectionName}. Check your Security Rules.`);
        }

        setError(err.message);
        setLoading(false);
      });

      return () => {
        console.log(`[Firestore] Unsubscribing from ${collectionName}`);
        unsubscribe();
      };
    } catch (err) {
      console.error("[Firestore] Hook initialization error:", err);
      setError(err.message);
      setLoading(false);
    }
  }, [collectionName, options.orderByField, options.orderDirection]);

  return { data, loading, error };
};

export default useFirestore;
