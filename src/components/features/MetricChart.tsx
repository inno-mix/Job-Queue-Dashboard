import { cn } from "@/utils/cn";

export interface MetricChartProps {
  label: string;
  value: string | number;
  sub?: string;
  trend?: "up" | "down" | "neutral";
  className?: string;
}

export default function MetricChart({
  label,
  value,
  sub,
  trend,
  className,
}: MetricChartProps) {
  return (
    <div
      className={cn(
        "rounded-lg border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900 px-4 py-3",
        className,
      )}
    >
      <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
        {label}
      </p>
      <p className="mt-1 text-2xl font-semibold text-gray-900 dark:text-gray-100 tabular-nums">
        {value}
      </p>
      {sub && (
        <p
          className={cn(
            "mt-0.5 text-xs",
            trend === "up" && "text-green-600 dark:text-green-400",
            trend === "down" && "text-red-600 dark:text-red-400",
            (!trend || trend === "neutral") &&
              "text-gray-500 dark:text-gray-400",
          )}
        >
          {sub}
        </p>
      )}
    </div>
  );
}
