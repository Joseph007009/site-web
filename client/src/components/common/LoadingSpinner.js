import React from 'react';

const sizeMap = {
  sm: 'w-4 h-4 border-2',
  md: 'w-8 h-8 border-2',
  lg: 'w-12 h-12 border-4',
  xl: 'w-16 h-16 border-4',
};

const LoadingSpinner = ({ size = 'md', className = '' }) => {
  return (
    <div
      className={`${sizeMap[size]} rounded-full border-dark-700 border-t-cyber-500 
                  animate-spin ${className}`}
      role="status"
      aria-label="Loading"
    />
  );
};

export default LoadingSpinner;
