import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { QUESTIONS } from '../../utils/constants';

const LIKERT_OPTIONS = [
  { value: 1, label: 'Strongly Disagree', color: 'border-red-200 hover:bg-red-50 text-red-700' },
  { value: 2, label: 'Disagree', color: 'border-orange-200 hover:bg-orange-50 text-orange-700' },
  { value: 3, label: 'Neutral', color: 'border-gray-200 hover:bg-gray-50 text-gray-700' },
  { value: 4, label: 'Agree', color: 'border-blue-200 hover:bg-blue-50 text-blue-700' },
  { value: 5, label: 'Strongly Agree', color: 'border-green-200 hover:bg-green-50 text-green-700' },
];

const LikertField = ({ question, control, error }) => (
  <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
    <label className="block text-gray-800 font-semibold mb-4 text-lg">
      {question.text}
    </label>

    <Controller
      name={question.id}
      control={control}
      rules={{ required: "Please select an option" }}
      render={({ field }) => (
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {LIKERT_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => field.onChange(option.value)}
              className={`
                p-3 rounded-lg border-2 text-sm font-medium transition-all duration-200 flex flex-col items-center justify-center min-h-[60px]
                ${field.value === option.value 
                  ? `${option.color.replace('hover:', '')} bg-opacity-10 ring-2 ring-offset-1 ring-blue-500 border-transparent shadow-md transform scale-105` 
                  : `${option.color} bg-white`}
              `}
            >
              <span className="mb-1 text-lg hidden sm:block">
                {/* Visual indicator logic could go here, e.g., emoji */}
                {option.value === 1 && "😡"}
                {option.value === 2 && "👎"}
                {option.value === 3 && "😐"}
                {option.value === 4 && "👍"}
                {option.value === 5 && "😍"}
              </span>
              <span>{option.label}</span>
            </button>
          ))}
        </div>
      )}
    />
    
    {error && (
      <p className="text-red-500 text-sm mt-3 flex items-center animate-pulse">
        <span>⚠</span> <span className="ml-1">{error.message}</span>
      </p>
    )}
  </div>
);

const SurveyPage2 = ({ onNext, onBack, initialData }) => {
  const { control, handleSubmit, formState: { errors } } = useForm({
    defaultValues: initialData || {}
  });

  const onSubmit = (data) => {
    onNext(data);
  };

  return (
    <div className="animate-fade-in">
      <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-6">Attitudes & Social Norms</h2>
      <p className="text-gray-600 mb-8">
        Indicate how much you agree or disagree with the following statements. 
        There are no right or wrong answers.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {QUESTIONS.attitudes.map((q) => (
          <LikertField 
            key={q.id} 
            question={q} 
            control={control} 
            error={errors[q.id]} 
          />
        ))}

        <div className="pt-8 flex justify-between items-center border-t border-gray-200 mt-8">
          <button
            type="button"
            onClick={onBack}
            className="px-6 py-3 text-gray-600 font-medium hover:text-gray-900 transition-colors"
          >
            ← BACK
          </button>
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

export default SurveyPage2;
