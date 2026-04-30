import { cn } from "@/utils/cn";

interface CostTrackerProps {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  estimatedCostUsd: number;
  provider: string;
  model: string;
  durationMs: number;
  className?: string | undefined;
}

export function CostTracker({
  promptTokens,
  completionTokens,
  totalTokens,
  estimatedCostUsd,
  provider,
  model,
  durationMs,
  className,
}: CostTrackerProps) {
  return (
    <div
      className={cn(
        "rounded-md border border-gray-200 dark:border-gray-700",
        "bg-gray-50 dark:bg-gray-800/50 px-4 py-3",
        "grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm",
        className,
      )}
    >
      <Stat label="Provider" value={`${provider} / ${model}`} />
      <Stat label="Duration" value={`${(durationMs / 1000).toFixed(1)}s`} />
      <Stat
        label="Cost"
        value={`$${estimatedCostUsd.toFixed(4)}`}
        highlight
      />
      <Stat label="Prompt tokens" value={promptTokens.toLocaleString()} />
      <Stat label="Completion" value={completionTokens.toLocaleString()} />
      <Stat label="Total tokens" value={totalTokens.toLocaleString()} />
    </div>
  );
}

function Stat({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div>
      <dt className="text-xs text-gray-500 dark:text-gray-400">{label}</dt>
      <dd
        className={cn(
          "mt-0.5 font-medium",
          highlight
            ? "text-[var(--color-brand-dark)] dark:text-[var(--color-brand)]"
            : "text-gray-900 dark:text-gray-100",
        )}
      >
        {value}
      </dd>
    </div>
  );
}
