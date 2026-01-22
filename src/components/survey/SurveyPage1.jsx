import React from 'react';
import { useForm } from 'react-hook-form';
import { QUESTIONS } from '../../utils/constants';

const SurveyPage1 = ({ onNext, initialData }) => {
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: initialData || {}
  });

  const onSubmit = (data) => {
    onNext(data);
  };

  return (
    <div className="animate-fade-in">
      <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-6">Demographics</h2>
      <p className="text-gray-600 mb-8">Please tell us a bit about yourself. This helps us understand how different groups view these issues.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {QUESTIONS.demographics.map((q) => (
          <div key={q.id} className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 transition-all">
            <label className="block text-gray-700 font-medium mb-3">
              {q.text} <span className="text-red-500">*</span>
            </label>

            {q.type === 'select' && (
              <select
                {...register(q.id, { required: "This field is required" })}
                className="w-full p-3 border border-gray-300 rounded-md bg-white focus:outline-none"
              >
                <option value="">Select an option...</option>
                {q.options.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            )}

            {q.type === 'radio' && (
              <div className="space-y-2">
                {q.options.map((opt) => (
                  <label key={opt} className="flex items-center space-x-3 cursor-pointer p-2 hover:bg-gray-50 rounded">
                    <input
                      type="radio"
                      value={opt}
                      {...register(q.id, { required: "This field is required" })}
                      className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                    />
                    <span className="text-gray-700">{opt}</span>
                  </label>
                ))}
              </div>
            )}

            {errors[q.id] && (
              <p className="text-red-500 text-sm mt-2 flex items-center">
                <span className="mr-1">⚠</span> {errors[q.id].message}
              </p>
            )}
          </div>
        ))}

        <div className="pt-6 flex justify-end">
          <button
            type="submit"
            className="px-8 py-3 bg-blue-600 text-white font-bold rounded-lg shadow hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all transform active:scale-95"
          >
            NEXT STEP →
          </button>
        </div>
      </form>
    </div>
  );
};

export default SurveyPage1;
