import React from 'react';

interface LoadingSpinnerProps {
  message?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ message }) => {
  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div className="animate-spin rounded-full h-12 w-12 border-4 border-t-4 border-indigo-200 border-t-indigo-600 mb-4"></div>
      {message && <p className="text-indigo-700 text-lg font-semibold">{message}</p>}
    </div>
  );
};

export default LoadingSpinner;