import React from 'react';

const ChartCard = ({ title, children, className = "" }) => {
  return (
    <div className={`bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow ${className}`}>
      <h3 className="text-lg font-bold text-gray-800 mb-6 tracking-tight">{title}</h3>
      <div className="w-full flex justify-center items-center">
        {children}
      </div>
    </div>
  );
};

export default ChartCard;
