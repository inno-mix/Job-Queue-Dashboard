import { useEffect } from "react";
import { X, CheckCircle, XCircle, AlertTriangle, Info } from "lucide-react";
import { cn } from "@/utils/cn";

export type ToastVariant = "success" | "error" | "warning" | "info";

export interface ToastItem {
  id: string;
  variant: ToastVariant;
  title: string;
  description?: string;
}

export interface ToastProps {
  toast: ToastItem;
  onDismiss: (id: string) => void;
  duration?: number;
}

const variantConfig: Record<
  ToastVariant,
  { icon: React.ElementType; classes: string }
> = {
  success: {
    icon: CheckCircle,
    classes:
      "border-green-200 bg-white dark:border-green-800 dark:bg-gray-900 text-green-700 dark:text-green-400",
  },
  error: {
    icon: XCircle,
    classes:
      "border-red-200 bg-white dark:border-red-800 dark:bg-gray-900 text-red-700 dark:text-red-400",
  },
  warning: {
    icon: AlertTriangle,
    classes:
      "border-yellow-200 bg-white dark:border-yellow-800 dark:bg-gray-900 text-yellow-700 dark:text-yellow-400",
  },
  info: {
    icon: Info,
    classes:
      "border-blue-200 bg-white dark:border-blue-800 dark:bg-gray-900 text-blue-700 dark:text-blue-400",
  },
};

export function Toast({ toast, onDismiss, duration = 5000 }: ToastProps) {
  const { id, variant, title, description } = toast;
  const { icon: Icon, classes } = variantConfig[variant];

  useEffect(() => {
    const timer = setTimeout(() => onDismiss(id), duration);
    return () => clearTimeout(timer);
  }, [id, duration, onDismiss]);

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={cn(
        "flex w-80 items-start gap-3 rounded-lg border p-4 shadow-lg",
        classes,
      )}
    >
      <Icon size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
          {title}
        </p>
        {description && (
          <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
            {description}
          </p>
        )}
      </div>
      <button
        onClick={() => onDismiss(id)}
        className="shrink-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
        aria-label="Dismiss"
      >
        <X size={14} aria-hidden="true" />
      </button>
    </div>
  );
}

export interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-label="Notifications"
      className="fixed bottom-20 right-4 z-50 flex flex-col gap-2 lg:bottom-4"
    >
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
}
