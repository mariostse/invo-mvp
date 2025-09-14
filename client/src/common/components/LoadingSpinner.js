import React from 'react';

// Reusable loading spinner component
const LoadingSpinner = ({ 
  size = 'md', 
  color = 'lime', 
  text = 'Loading...',
  showText = true,
  className = '' 
}) => {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8',
    xl: 'h-12 w-12',
  };

  const colorClasses = {
    lime: 'border-lime-400',
    white: 'border-white',
    gray: 'border-gray-400',
    blue: 'border-blue-400',
    green: 'border-green-400',
    red: 'border-red-400',
    yellow: 'border-yellow-400',
  };

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div 
        className={`animate-spin rounded-full border-2 border-transparent ${sizeClasses[size]} ${colorClasses[color]} border-t-current`}
      />
      {showText && text && (
        <p className="mt-2 text-sm text-gray-400">{text}</p>
      )}
    </div>
  );
};

export default LoadingSpinner;
