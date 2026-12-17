import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, X } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { Button } from '@/components/ui/Primitives';

export function ToastContainer() {
  const toasts = useAppStore((s) => s.toasts);
  const dismissToast = useAppStore((s) => s.dismissToast);

  return (
    <div
      className="fixed bottom-20 md:bottom-5 right-4 z-50 flex flex-col gap-2 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
      role="region"
      aria-label="Notifications"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="pointer-events-auto rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-2.5 shadow-sm flex items-start gap-2.5"
          >
            {toast.variant === 'success' ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <Info className="h-4 w-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
            )}
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-medium text-[var(--text)]">{toast.title}</p>
              {toast.description && (
                <p className="text-[12px] text-[var(--text-secondary)] truncate">{toast.description}</p>
              )}
            </div>
            {toast.undoLabel && toast.onUndo && (
              <Button
                variant="ghost"
                size="sm"
                className="text-indigo-600 dark:text-indigo-400 h-7 px-2 min-h-[28px]"
                onClick={() => {
                  toast.onUndo?.();
                  dismissToast(toast.id);
                }}
              >
                {toast.undoLabel}
              </Button>
            )}
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-[var(--text-muted)] hover:text-[var(--text)] p-1 rounded"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
