import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';

export const ToastViewport: React.FC = () => {
  const { toasts, dismissToast } = useSkillSwap();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[100] flex w-[calc(100vw-2.5rem)] max-w-md flex-col gap-2.5 pointer-events-none"
    >
      {toasts.map((t) => {
        const icon =
          t.type === 'success' ? (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-[#C7F36B]" />
          ) : t.type === 'error' ? (
            <AlertCircle className="h-5 w-5 shrink-0 text-[#FF806B]" />
          ) : (
            <Info className="h-5 w-5 shrink-0 text-[#7955E8] dark:text-[#C7F36B]" />
          );

        const borderClass =
          t.type === 'success'
            ? 'border-emerald-200/90 dark:border-[#C7F36B]/40'
            : t.type === 'error'
            ? 'border-[#FF806B]/60 dark:border-[#FF806B]/50'
            : 'border-[#7955E8]/35 dark:border-[#7955E8]/50';

        return (
          <div
            key={t.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 rounded-2xl border bg-white/95 p-4 shadow-elevated backdrop-blur-md transition-all dark:bg-[#1E1736]/95 ${borderClass}`}
          >
            <div className="mt-0.5">{icon}</div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-extrabold text-[#252039] dark:text-white">{t.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#77738A] dark:text-slate-300">
                {t.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-[#77738A] hover:bg-[#F0EAFE] hover:text-[#252039] dark:hover:bg-white/10 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
