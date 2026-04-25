import React from 'react';

const MetricCard = ({ title, value, icon: Icon, trend, trendValue }) => {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm transition-all duration-200 hover:shadow-md hover:border-blue-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
          <h3 className="text-3xl font-bold text-gray-900">{value}</h3>
        </div>
        <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
          {Icon && <Icon size={28} />}
        </div>
      </div>
      {trend && (
        <div className="mt-4 flex items-center text-sm">
          <span className={`font-medium ${trend === 'up' ? 'text-emerald-600' : 'text-rose-600'}`}>
            {trend === 'up' ? '↑' : '↓'} {trendValue}
          </span>
          <span className="text-gray-400 ml-2">vs last period</span>
        </div>
      )}
    </div>
  );
};

export default MetricCard;
