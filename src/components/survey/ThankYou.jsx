import React, { useState } from 'react';
import { CheckCircle, Share2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const ThankYou = () => {
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.origin);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-xl w-full bg-white rounded-2xl shadow-xl overflow-hidden text-center p-8 md:p-12 animate-fade-in">
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Thank You!
        </h1>
        
        <p className="text-gray-600 text-lg mb-8">
          Your response has been recorded anonymously. Your contribution helps us understand social attitudes in Kenya.
        </p>

        <div className="bg-blue-50 rounded-lg p-6 mb-8 text-left">
          <h3 className="font-bold text-blue-900 mb-2 text-sm uppercase tracking-wide">Where to see results</h3>
          <p className="text-blue-800 mb-3">
            Results will be published publicly once we reach 200+ responses.
          </p>
          <a href="#" className="text-blue-600 font-semibold hover:underline flex items-center">
            View Results Dashboard <ArrowRight className="w-4 h-4 ml-1" />
          </a>
        </div>

        <div className="space-y-4">
          <button
            onClick={handleShare}
            className={`
              w-full py-3 px-6 rounded-lg font-bold flex items-center justify-center transition-all
              ${copied 
                ? 'bg-green-600 text-white' 
                : 'bg-gray-900 text-white hover:bg-gray-800 hover:shadow-lg'}
            `}
          >
            {copied ? (
              <>COPIED! ✓</>
            ) : (
              <>
                <Share2 className="w-5 h-5 mr-2" /> Share Survey Link
              </>
            )}
          </button>
          
          <Link 
            to="/" 
            className="block w-full py-3 px-6 rounded-lg font-medium text-gray-500 hover:bg-gray-100 transition-colors"
          >
            Close
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ThankYou;
