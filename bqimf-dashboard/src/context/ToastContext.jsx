import React, { createContext, useContext, useState, useCallback } from 'react';
import { MdCheckCircle, MdError, MdInfo, MdClose } from 'react-icons/md';
import clsx from 'clsx';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info', duration = 3000) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={clsx(
              "flex items-center gap-3 p-4 rounded-lg shadow-lg min-w-[300px] border transform transition-all duration-300 animate-in slide-in-from-right",
              toast.type === 'success' ? "bg-emerald-50 text-emerald-800 border-emerald-200" :
              toast.type === 'error' ? "bg-rose-50 text-rose-800 border-rose-200" :
              "bg-blue-50 text-blue-800 border-blue-200"
            )}
          >
            {toast.type === 'success' && <MdCheckCircle size={24} className="text-emerald-500" />}
            {toast.type === 'error' && <MdError size={24} className="text-rose-500" />}
            {toast.type === 'info' && <MdInfo size={24} className="text-blue-500" />}
            
            <p className="flex-1 text-sm font-medium">{toast.message}</p>
            
            <button 
              onClick={() => removeToast(toast.id)}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <MdClose size={20} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
