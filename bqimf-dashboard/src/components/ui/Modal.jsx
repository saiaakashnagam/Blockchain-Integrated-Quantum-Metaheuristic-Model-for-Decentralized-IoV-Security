import React from 'react';
import { MdClose } from 'react-icons/md';
import clsx from 'clsx';

const Modal = ({ isOpen, onClose, title, children, maxWidth = "max-w-lg" }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      ></div>

      {/* Modal Content */}
      <div className={clsx(
        "relative bg-white rounded-2xl shadow-2xl w-full overflow-hidden transform transition-all animate-in fade-in zoom-in-95 duration-200",
        maxWidth
      )}>
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h3 className="text-lg font-bold text-gray-900">{title}</h3>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 hover:bg-gray-100 p-1.5 rounded-full transition-colors"
          >
            <MdClose size={20} />
          </button>
        </div>
        <div className="px-6 py-6 max-h-[75vh] overflow-y-auto w-full">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;
