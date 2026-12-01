import React, { useState, useCallback } from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';
import { ToastContext } from './useToast';
import type { ToastVariant } from './useToast';

interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
}

/**
 * Provides non-blocking, aria-live toast notifications across the application.
 */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, variant: ToastVariant = 'success') => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, variant }]);

    window.setTimeout(() => {
      dismissToast(id);
    }, 3800);
  }, [dismissToast]);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      <div
        aria-live="polite"
        aria-atomic="true"
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)] pointer-events-none"
      >
        {toasts.map((toast) => {
          const isWarning = toast.variant === 'warning';
          const Icon = isWarning ? AlertTriangle : toast.variant === 'info' ? Info : CheckCircle2;

          return (
            <div
              key={toast.id}
              role="status"
              className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-2xl border shadow-lg animate-popover editorial-glass-surface ${
                isWarning
                  ? 'border-[#F0D5C7] text-[#A35733]'
                  : 'border-[#D1DFD4] text-[#233D32]'
              }`}
            >
              <Icon className={`h-4 w-4 shrink-0 mt-0.5 ${isWarning ? 'text-[#A35733]' : 'text-[#233D32]'}`} />
              <p className="text-xs font-medium text-[#252A27] flex-1 leading-snug">
                {toast.message}
              </p>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="p-1 -m-1 text-[#5B625A] hover:text-[#252A27] rounded-lg cursor-pointer transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
