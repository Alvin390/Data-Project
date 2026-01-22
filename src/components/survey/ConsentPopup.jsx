import React from 'react';

const ConsentPopup = ({ onConsent, onDecline }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-2xl bg-white rounded-xl shadow-2xl overflow-hidden animate-fade-in">
        <div className="p-6 md:p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 border-b pb-4">INFORMED CONSENT</h2>
          
          <div className="space-y-4 text-gray-600 text-sm md:text-base max-h-[60vh] overflow-y-auto pr-2">
            <p className="font-semibold text-gray-800">Before you begin, please review:</p>

            <div className="space-y-2">
              <h3 className="font-bold text-gray-800 text-xs tracking-wider uppercase">What This Survey Is</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>Anonymous research on social attitudes in Kenya</li>
                <li>16 questions about gender, relationships, and social change</li>
                <li>Takes approximately 5-7 minutes to complete</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="font-bold text-gray-800 text-xs tracking-wider uppercase">What We Collect</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>Your survey responses</li>
                <li>Basic demographics (age, gender, location, education)</li>
                <li>Timestamp of submission</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="font-bold text-gray-800 text-xs tracking-wider uppercase">What We Don't Collect</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>Names, emails, or any personal identifiers</li>
                <li>IP addresses or device information</li>
                <li>Location data beyond what you voluntarily select</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="font-bold text-gray-800 text-xs tracking-wider uppercase">Your Rights</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>Participation is completely voluntary</li>
                <li>You can exit at any time without penalty</li>
                <li>Your data will be analyzed only in aggregate</li>
                <li>Results will be published in summary form</li>
              </ul>
            </div>

            <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 text-blue-800 text-xs">
              <strong>Data Usage:</strong> Your responses will be combined with others and analyzed by AI to understand social trends. No individual responses will be identifiable.
            </div>

            <p className="text-xs text-gray-500 pt-2">
              By clicking "I Consent," you confirm you are 18 years or older, understand this is anonymous research, and voluntarily agree to participate.
            </p>
          </div>

          <div className="mt-8 flex flex-col md:flex-row gap-4 justify-end">
            <button
              onClick={onDecline}
              className="px-6 py-3 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors focus:ring-2 focus:ring-gray-300 focus:outline-none"
            >
              NO THANKS
            </button>
            <button
              onClick={onConsent}
              className="px-6 py-3 text-white bg-blue-600 hover:bg-blue-700 rounded-lg font-bold shadow-md hover:shadow-lg transition-all focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
            >
              I CONSENT AND BEGIN
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConsentPopup;
