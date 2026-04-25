import React from 'react';
import clsx from 'clsx';

const StatusBadge = ({ status }) => {
  if (!status) return null;
  const normalizedStatus = status.toString().toLowerCase();
  
  const styles = {
    trusted: "bg-emerald-100 text-emerald-800 border-emerald-200",
    benign: "bg-emerald-100 text-emerald-800 border-emerald-200",
    suspicious: "bg-amber-100 text-amber-800 border-amber-200",
    malicious: "bg-rose-100 text-rose-800 border-rose-200",
    granted: "bg-emerald-100 text-emerald-800 border-emerald-200",
    denied: "bg-rose-100 text-rose-800 border-rose-200",
    pending: "bg-blue-100 text-blue-800 border-blue-200",
  };

  const defaultStyle = "bg-gray-100 text-gray-800 border-gray-200";

  return (
    <span className={clsx(
      "px-2.5 py-1 rounded-full text-xs font-semibold border",
      styles[normalizedStatus] || defaultStyle
    )}>
      {status}
    </span>
  );
};

export default StatusBadge;
