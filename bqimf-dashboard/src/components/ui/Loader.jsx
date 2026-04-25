import React from 'react';

const Loader = ({ fullScreen = false }) => {
  const spinner = (
    <div className="animate-spin rounded-full h-10 w-10 border-4 border-gray-200 border-t-blue-600"></div>
  );
  
  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-50">
        {spinner}
      </div>
    );
  }
  
  return (
    <div className="flex justify-center items-center p-8 w-full">
      {spinner}
    </div>
  );
};

export default Loader;
