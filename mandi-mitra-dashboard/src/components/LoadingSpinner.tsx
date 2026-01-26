/**
 * Loading Spinner Component
 * Beautiful loading animation with tricolor theme
 */

import React from 'react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  message?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  message = 'Loading...'
}) => {
  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-12 h-12',
    lg: 'w-16 h-16'
  };

  return (
    <div className="flex flex-col items-center justify-center p-8">
      <div className={`${sizeClasses[size]} relative`}>
        {/* Tricolor spinning ring */}
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-saffron border-r-white border-b-green animate-spin"></div>
        <div className="absolute inset-2 rounded-full border-2 border-transparent border-t-green border-r-saffron border-b-white animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
      </div>
      
      {message && (
        <p className="mt-4 text-sm text-secondary animate-pulse">
          {message}
        </p>
      )}
    </div>
  );
};

export default LoadingSpinner;