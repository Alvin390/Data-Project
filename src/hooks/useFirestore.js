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
    setLoading(true);
    try {
      const collectionRef = collection(db, collectionName);
      
      // Default order by timestamp desc if available, or just fetch
      let q = query(collectionRef);
      
      if (options.orderByField) {
        q = query(collectionRef, orderBy(options.orderByField, options.orderDirection || 'desc'));
      }

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const documents = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          // Convert Firestore timestamps to JS Date objects if needed
          timestamp: doc.data().timestamp?.toDate ? doc.data().timestamp.toDate() : doc.data().timestamp
        }));
        
        setData(documents);
        setLoading(false);
      }, (err) => {
        console.error(`Error fetching ${collectionName}:`, err);
        setError(err.message);
        setLoading(false);
      });

      return () => unsubscribe();
    } catch (err) {
      console.error("Firestore setup error:", err);
      setError(err.message);
      setLoading(false);
    }
  }, [collectionName, options.orderByField, options.orderDirection]);

  return { data, loading, error };
};

export default useFirestore;
