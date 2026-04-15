import { useState, useEffect, useCallback, createContext, useContext } from 'react';
import { X, CheckCircle, AlertTriangle, Info, AlertCircle } from 'lucide-react';

const ToastContext = createContext(null);

const ICONS = {
  success: <CheckCircle className="w-5 h-5" style={{ color: '#30d158' }} />,
  error: <AlertCircle className="w-5 h-5" style={{ color: '#ff453a' }} />,
  warning: <AlertTriangle className="w-5 h-5" style={{ color: '#ffd60a' }} />,
  info: <Info className="w-5 h-5" style={{ color: '#2997ff' }} />,
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type, duration }]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      {/* Toast Container */}
      <div className="fixed top-4 right-4 z-[100] flex flex-col gap-3 max-w-sm w-full pointer-events-none">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onRemove={removeToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastItem({ toast, onRemove }) {
  useEffect(() => {
    const timer = setTimeout(() => onRemove(toast.id), toast.duration);
    return () => clearTimeout(timer);
  }, [toast, onRemove]);

  return (
    <div
      className="glass-card toast-enter pointer-events-auto flex items-start gap-3 p-4"
      style={{ borderRadius: '14px' }}
    >
      <div className="flex-shrink-0 mt-0.5">{ICONS[toast.type]}</div>
      <p className="flex-1 text-sm" style={{ color: 'rgba(255,255,255,0.9)' }}>
        {toast.message}
      </p>
      <button
        onClick={() => onRemove(toast.id)}
        className="flex-shrink-0 p-0.5 rounded-full hover:bg-white/10 transition-colors"
      >
        <X className="w-4 h-4" style={{ color: 'rgba(255,255,255,0.4)' }} />
      </button>
    </div>
  );
}

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within a ToastProvider');
  return context;
};
