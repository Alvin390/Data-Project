import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SurveyPage1 from './SurveyPage1';
import SurveyPage2 from './SurveyPage2';
import SurveyPage3 from './SurveyPage3';
import ProgressBar from './ProgressBar';
import { saveResponse } from '../../utils/firebase';

const SurveyContainer = () => {
  const navigate = useNavigate();
  
  const [currentPage, setCurrentPage] = useState(1);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Check for consent
    const consent = localStorage.getItem('survey_consent');
    if (!consent) {
      navigate('/');
    }
    
    // Generate session ID if not exists
    if (!sessionStorage.getItem('survey_session_id')) {
      const sessionId = typeof crypto !== 'undefined' && crypto.randomUUID 
        ? crypto.randomUUID() 
        : Math.random().toString(36).substring(2) + Date.now().toString(36);
      sessionStorage.setItem('survey_session_id', sessionId);
    }
  }, [navigate]);

  const handleNext = (pageData) => {
    setFormData(prev => ({ ...prev, ...pageData }));
    setCurrentPage(prev => prev + 1);
    window.scrollTo(0, 0);
  };

  const handleBack = () => {
    if (currentPage === 1) {
      navigate('/');
    } else {
      setCurrentPage(prev => prev - 1);
      window.scrollTo(0, 0);
    }
  };

  const handleSubmit = async (finalPageData) => {
    console.log("[Survey] Starting submission process...");
    setLoading(true);
    setError(null);

    // Timeout helper: rejects after specified milliseconds
    const timeout = (ms) => new Promise((_, reject) => 
      setTimeout(() => reject(new Error(`Submission timed out after ${ms/1000}s`)), ms)
    );

    try {
      const completeData = {
        ...formData,
        ...finalPageData,
        session_id: sessionStorage.getItem('survey_session_id'),
        // Metadata
        client_timestamp: new Date().toISOString(),
      };

      console.log("[Survey] Data payload ready:", completeData);

      // Race the saveResponse against a 10-second timeout (optimized for user expectation)
      await Promise.race([
        saveResponse(completeData),
        timeout(10000) // 10 seconds
      ]);
      
      console.log("[Survey] Submission confirmed by server. Transitioning...");
      
      // Navigate immediately for a snappy feel
      navigate('/thank-you', { replace: true });
      
      // Cleanup in background
      sessionStorage.removeItem('survey_session_id');
      localStorage.removeItem('survey_consent'); 
    } catch (err) {
      console.error("[Survey] Submission process failed:", err.message);
      
      let userMessage = "Failed to submit survey. Please try again.";
      if (err.message.includes("timed out")) {
        userMessage = "The request timed out. This might be due to a poor connection or server issues.";
      } else if (err.message.includes("invalid or missing")) {
        userMessage = "System Error: Database configuration is incorrect.";
      }

      setError(userMessage);
    } finally {
      setLoading(false);
      console.log("[Survey] Submission process ended.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <ProgressBar currentPage={currentPage} totalPages={3} />
        
        <div className="bg-white rounded-xl shadow-lg p-6 md:p-10 relative">
          {error && (
            <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6 flex items-center">
              <span className="mr-2">⚠</span> {error}
            </div>
          )}

          {currentPage === 1 && (
            <SurveyPage1 
              onNext={handleNext} 
              initialData={formData} 
            />
          )}
          
          {currentPage === 2 && (
            <SurveyPage2 
              onNext={handleNext} 
              onBack={handleBack}
              initialData={formData} 
            />
          )}
          
          {currentPage === 3 && (
            <SurveyPage3 
              onSubmit={handleSubmit} 
              onBack={handleBack}
              initialData={formData}
              loading={loading}
            />
          )}
        </div>
        
        <div className="text-center mt-8 text-gray-400 text-xs">
          Secure • Anonymous • Encrypted
        </div>
      </div>
    </div>
  );
};

export default SurveyContainer;
