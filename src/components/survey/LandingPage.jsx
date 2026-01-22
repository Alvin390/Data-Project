import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ConsentPopup from './ConsentPopup';
import { Shield, Clock, BarChart3, ChevronRight } from 'lucide-react';

const LandingPage = () => {
  const [showConsent, setShowConsent] = useState(false);
  const navigate = useNavigate();

  const handleConsent = () => {
    // Save consent state (optional, can be passed via state)
    localStorage.setItem('survey_consent', 'true');
    navigate('/survey');
  };

  const handleDecline = () => {
    setShowConsent(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-3xl w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        {/* Header Section */}
        <div className="bg-blue-600 p-8 md:p-12 text-center text-white">
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-4">
            SOCIAL ATTITUDES IN KENYA
          </h1>
          <p className="text-blue-100 text-lg md:text-xl font-medium max-w-xl mx-auto">
            Help us understand how Kenyans think about gender, relationships, and social change.
          </p>
        </div>

        {/* Content Section */}
        <div className="p-8 md:p-12">
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <div className="text-center space-y-2">
              <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto text-blue-600">
                <Clock size={24} />
              </div>
              <h3 className="font-bold text-gray-900">5-7 Minutes</h3>
              <p className="text-sm text-gray-500">Quick and easy to complete</p>
            </div>
            
            <div className="text-center space-y-2">
              <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto text-blue-600">
                <Shield size={24} />
              </div>
              <h3 className="font-bold text-gray-900">Anonymous</h3>
              <p className="text-sm text-gray-500">No personal data collected</p>
            </div>

            <div className="text-center space-y-2">
              <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto text-blue-600">
                <BarChart3 size={24} />
              </div>
              <h3 className="font-bold text-gray-900">Open Data</h3>
              <p className="text-sm text-gray-500">Results shared publicly</p>
            </div>
          </div>

          <div className="text-center space-y-8">
            <p className="text-gray-600 max-w-lg mx-auto leading-relaxed">
              This survey is for research purposes to map the changing social landscape in Kenya. 
              Your honest participation is voluntary and deeply appreciated.
            </p>

            <button
              onClick={() => setShowConsent(true)}
              className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white transition-all duration-200 bg-blue-600 rounded-full hover:bg-blue-700 hover:shadow-lg hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600"
            >
              BEGIN SURVEY
              <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
        
        <div className="bg-gray-50 p-4 text-center text-xs text-gray-400 border-t border-gray-100">
          Independent Research • Kenya 2026
        </div>
      </div>

      {showConsent && (
        <ConsentPopup 
          onConsent={handleConsent} 
          onDecline={handleDecline} 
        />
      )}
    </div>
  );
};

export default LandingPage;
