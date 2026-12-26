import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { SuccessTick, ErrorBadge } from "../components/ui/StatusIcon";

const ToastContext = createContext(null);

// eslint-disable-next-line react/prop-types
export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const dismissToast = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const showToast = useCallback(
        (message, { variant = "info", durationMs = 3500 } = {}) => {
            const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
            setToasts((prev) => [...prev.slice(-3), { id, message, variant }]);
            if (durationMs > 0) {
                setTimeout(() => dismissToast(id), durationMs);
            }
            return id;
        },
        [dismissToast],
    );

    const value = useMemo(() => ({ showToast, dismissToast }), [showToast, dismissToast]);

    return (
        <ToastContext.Provider value={value}>
            {children}
            <div
                aria-live="polite"
                aria-atomic="false"
                className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
            >
                {toasts.map((toast) => {
                    const tone =
                        toast.variant === "success"
                            ? "border-ok bg-raised text-ink"
                            : toast.variant === "error"
                              ? "border-danger bg-raised text-danger"
                              : toast.variant === "warning"
                                ? "border-warn bg-raised text-ink"
                                : "border-line-strong bg-raised text-ink";
                    return (
                        <div
                            key={toast.id}
                            role="status"
                            className={`pointer-events-auto flex items-center justify-between gap-3 rounded-card border-l-4 px-4 py-3 text-sm shadow-lg ${tone}`}
                        >
                            <span className="flex items-center gap-2">
                                {toast.variant === "success" && <SuccessTick size={20} className="shrink-0" />}
                                {toast.variant === "error" && <ErrorBadge size={20} className="shrink-0" />}
                                <span>{toast.message}</span>
                            </span>
                            <button
                                type="button"
                                aria-label="Dismiss notification"
                                onClick={() => dismissToast(toast.id)}
                                className="shrink-0 rounded-control px-1.5 py-0.5 text-xs text-muted hover:bg-sunken hover:text-ink"
                            >
                                ✕
                            </button>
                        </div>
                    );
                })}
            </div>
        </ToastContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
    const context = useContext(ToastContext);
    if (!context) {
        return { showToast: () => {}, dismissToast: () => {} };
    }
    return context;
}
