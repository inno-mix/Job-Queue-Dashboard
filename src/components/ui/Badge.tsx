import { cn } from "@/utils/cn";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?:
    | "default"
    | "pending"
    | "running"
    | "completed"
    | "failed"
    | "cancelled"
    | "low"
    | "normal"
    | "high"
    | "critical";
}

const variantClasses: Record<NonNullable<BadgeProps["variant"]>, string> = {
  default:
    "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  pending:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  running:
    "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  completed:
    "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  failed:
    "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  cancelled:
    "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
  low:
    "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
  normal:
    "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  high:
    "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  critical:
    "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
};

export default function Badge({
  variant = "default",
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        variantClasses[variant],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
