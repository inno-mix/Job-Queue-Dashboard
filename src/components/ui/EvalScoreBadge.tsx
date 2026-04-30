import { cn } from "@/utils/cn";

interface EvalScoreBadgeProps {
  label: string;
  score: number | null;
  className?: string | undefined;
}

function scoreColor(score: number) {
  if (score >= 0.8) return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
  if (score >= 0.5) return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400";
  return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
}

export function EvalScoreBadge({ label, score, className }: EvalScoreBadgeProps) {
  if (score == null || isNaN(score)) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium",
          "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400",
          className,
        )}
      >
        {label}: —
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium",
        scoreColor(score),
        className,
      )}
    >
      {label}: {(score * 100).toFixed(0)}%
    </span>
  );
}
