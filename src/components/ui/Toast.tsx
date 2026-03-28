"use client";

import React, { createContext, useContext, useState, useCallback } from 'react';
import Link from "next/link";
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import clsx from 'clsx';

type ToastType = 'success' | 'error' | 'info';

type ToastAction = {
  label: string;
  href: string;
};

interface Toast {
  id: string;
  message: string;
  type: ToastType;
  action?: ToastAction;
}

interface ToastContextType {
  showToast: (message: string, type: ToastType, action?: ToastAction) => void;
  showRateLimitToast: () => void;
  showServiceDownToast: () => void;
  showSessionExpiredToast: () => void;
  showServerErrorToast: () => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, type: ToastType, action?: ToastAction) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type, action }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 3000);
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  return (
    <ToastContext.Provider
      value={{
        showToast,
        showRateLimitToast: () => showToast("Too many requests. Please wait a moment.", "error"),
        showServiceDownToast: () => showToast("Service unavailable. Try again shortly.", "error"),
        showSessionExpiredToast: () => showToast("Session expired. Logging you out...", "error"),
        showServerErrorToast: () => showToast("Server error. Our team has been notified.", "error"),
      }}
    >
      {children}
      <div className="fixed top-5 right-5 z-[100] flex flex-col gap-3 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={clsx(
              "pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-lg shadow-xl border animate-in slide-in-from-right duration-300 min-w-[300px]",
              toast.type === 'success' && "bg-green-50 border-green-200 text-green-800 dark:bg-[#1C1C1C] dark:border-white/10 dark:text-white",
              toast.type === 'error' && "bg-red/5 border-red/10 text-red-dark dark:bg-[#1C1C1C] dark:border-white/10 dark:text-white",
              toast.type === 'info' && "bg-blue-50 border-blue-200 text-blue-800 dark:bg-[#1C1C1C] dark:border-white/10 dark:text-white"
            )}
          >
            {toast.type === 'success' && <CheckCircle size={20} className="text-green-500 shrink-0" />}
            {toast.type === 'error' && <AlertCircle size={20} className="text-red shrink-0" />}
            {toast.type === 'info' && <Info size={20} className="text-blue-500 shrink-0" />}
            
            <p className="text-sm font-medium flex-1">{toast.message}</p>

            {toast.action && (
              <Link
                href={toast.action.href}
                className="px-3 py-1.5 rounded-md text-[11px] font-black uppercase tracking-widest bg-white/80 border border-gray-lt/20 hover:border-ink hover:text-ink transition-colors dark:bg-white/5 dark:border-white/10 dark:text-white/80 dark:hover:bg-white/10"
              >
                {toast.action.label}
              </Link>
            )}
            
            <button
              onClick={() => removeToast(toast.id)}
              className="p-1 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
