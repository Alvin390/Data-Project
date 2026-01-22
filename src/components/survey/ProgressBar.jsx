import React from 'react';

const ProgressBar = ({ currentPage, totalPages = 3 }) => {
  const progress = (currentPage / totalPages) * 100;

  return (
    <div className="w-full mb-8">
      <div className="flex justify-between items-end mb-2">
        <span className="text-sm font-medium text-blue-600">
          Page {currentPage} of {totalPages}
        </span>
        <span className="text-xs text-gray-500 font-semibold">
          {Math.round(progress)}% Complete
        </span>
      </div>
      
      {/* Track */}
      <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
        {/* Fill */}
        <div 
          className="h-full bg-blue-600 transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Step Indicators (Optional visual flair) */}
      <div className="flex justify-between mt-2 px-1">
        {[...Array(totalPages)].map((_, index) => (
          <div 
            key={index}
            className={`flex flex-col items-center ${index + 1 <= currentPage ? 'text-blue-600' : 'text-gray-300'}`}
          >
            <div className={`w-2 h-2 rounded-full mb-1 ${index + 1 <= currentPage ? 'bg-blue-600' : 'bg-gray-300'}`} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProgressBar;
