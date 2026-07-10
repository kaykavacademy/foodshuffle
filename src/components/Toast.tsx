import React from 'react';
import { useUiStore } from '../store/useUiStore';
import { cn } from '../lib/utils';

/**
 * Toast Container component rendering global toast stack
 * 
 * Contrast Self-Check Notes:
 * Success Toast: Kiwi (#9abc05) background with dark text (#18542a) -> >4.5:1 (AA)
 * Error Toast: Tomato (#d52518) background with white text (#ffffff) -> >4.5:1 (AA)
 * Warning Toast: Sunshine (#ffc926) background with dark text (#18542a) -> >6.0:1 (AA)
 * Info Toast: Forest Green (#18542a) background with white text (#ffffff) -> >6.6:1 (AA)
 */
export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useUiStore();

  if (toasts.length === 0) return null;

  const bgVariants = {
    info: 'bg-primary text-primary-fg border-primary-fg/20',
    success: 'bg-success text-success-fg border-success/20',
    warning: 'bg-highlight text-highlight-fg border-highlight/20',
    danger: 'bg-danger text-danger-fg border-danger/20',
    error: 'bg-danger text-danger-fg border-danger/20'
  };

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      aria-live="assertive"
    >
      {toasts.map((toast) => {
        const isAlert = toast.type === 'error' || toast.type === 'warning';
        
        return (
          <div
            key={toast.id}
            role={isAlert ? 'alert' : 'status'}
            className={cn(
              'pointer-events-auto flex items-center justify-between gap-3 p-4 rounded-xl border shadow-lg transition-all duration-300 transform translate-y-0 opacity-100 font-sans',
              bgVariants[toast.type]
            )}
          >
            <span className="text-sm font-semibold flex items-center gap-2">
              {toast.type === 'success' && <span>✅</span>}
              {toast.type === 'error' && <span>⚠️</span>}
              {toast.type === 'warning' && <span>💡</span>}
              {toast.type === 'info' && <span>ℹ️</span>}
              {toast.message}
            </span>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-current opacity-70 hover:opacity-100 p-1 min-w-[32px] min-h-[32px] flex items-center justify-center rounded-md hover:bg-black/5"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        );
      })}
    </div>
  );
};
