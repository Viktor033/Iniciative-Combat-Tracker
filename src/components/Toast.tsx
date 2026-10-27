import React from 'react';

export interface ToastProps {
  message: string;
  type?: 'success' | 'warning' | 'info' | 'error';
  onClose?: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, type = 'info' }) => {
  const dotColor = {
    success: 'bg-emerald-400',
    warning: 'bg-amber-400',
    error: 'bg-rose-400',
    info: 'bg-blue-400'
  }[type];

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 shadow-2xl transition-all"
    >
      <span className={`w-2.5 h-2.5 rounded-full ${dotColor}`} />
      <p className="text-sm font-medium tracking-wide">{message}</p>
    </div>
  );
};
