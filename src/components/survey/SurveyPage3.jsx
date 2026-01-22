import React from 'react';
import { useForm } from 'react-hook-form';
import { QUESTIONS } from '../../utils/constants';

const SurveyPage3 = ({ onSubmit, onBack, initialData, loading }) => {
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: initialData || {}
  });

  const handleFormSubmit = (data) => {
    onSubmit(data);
  };

  return (
    <div className="animate-fade-in">
      <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-6">Scenarios & Causation</h2>
      <p className="text-gray-600 mb-8">
        Finally, a few questions about your observations and experiences.
      </p>

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-8">
        {QUESTIONS.scenarios.map((q) => (
          <div key={q.id} className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
            <label className="block text-gray-800 font-medium mb-4 text-lg">
              {q.text} <span className="text-red-500">*</span>
            </label>

            {q.type === 'select' && (
              <select
                {...register(q.id, { required: "This field is required" })}
                className="w-full p-3 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select an option...</option>
                {q.options.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            )}

            {q.type === 'radio' && (
              <div className="space-y-3">
                {q.options.map((opt) => (
                  <label 
                    key={opt} 
                    className="flex items-start p-3 border border-gray-100 rounded-lg hover:bg-blue-50 cursor-pointer transition-colors"
                  >
                    <input
                      type="radio"
                      value={opt}
                      {...register(q.id, { required: "This field is required" })}
                      className="mt-1 w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500 shrink-0"
                    />
                    <span className="ml-3 text-gray-700 leading-relaxed">{opt}</span>
                  </label>
                ))}
              </div>
            )}

            {errors[q.id] && (
              <p className="text-red-500 text-sm mt-2">
                ⚠ {errors[q.id].message}
              </p>
            )}
          </div>
        ))}

        <div className="pt-8 flex justify-between items-center border-t border-gray-200 mt-8">
          <button
            type="button"
            onClick={onBack}
            disabled={loading}
            className="px-6 py-3 text-gray-600 font-medium hover:text-gray-900 transition-colors disabled:opacity-50"
          >
            ← BACK
          </button>
          
          <button
            type="submit"
            disabled={loading}
            className={`
              px-8 py-3 bg-green-600 text-white font-bold rounded-lg shadow hover:bg-green-700 
              focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 
              transition-all transform active:scale-95 flex items-center
              ${loading ? 'opacity-70 cursor-wait' : ''}
            `}
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                SUBMITTING...
              </>
            ) : (
              'SUBMIT SURVEY ✓'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SurveyPage3;
