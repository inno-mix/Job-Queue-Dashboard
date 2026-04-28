import { useMetrics } from "@/hooks/useMetrics";
import MetricChart from "./MetricChart";
import { formatDuration } from "@/utils/formatters";

export default function QueueStats() {
  const { data, isLoading } = useMetrics();

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-20 rounded-lg bg-gray-100 dark:bg-gray-800 animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (!data) return null;

  const { counts, successRate, avgDurationMs, throughput, workers } = data;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      <MetricChart
        label="Pending"
        value={counts.pending}
        sub={`${counts.running} running`}
        trend="neutral"
      />
      <MetricChart
        label="Completed"
        value={counts.completed}
        sub={`${counts.cancelled} cancelled`}
        trend="up"
      />
      <MetricChart
        label="Failed"
        value={counts.failed}
        sub={counts.failed > 0 ? "needs attention" : "all clear"}
        trend={counts.failed > 0 ? "down" : "up"}
      />
      <MetricChart
        label="Success rate"
        value={`${successRate.toFixed(1)}%`}
        sub={`${counts.total} total`}
        trend={
          successRate >= 0.9 ? "up" : successRate >= 0.7 ? "neutral" : "down"
        }
      />
      <MetricChart
        label="Avg duration"
        value={formatDuration(avgDurationMs)}
        sub={`${throughput.lastHour}/hr · ${throughput.lastDay}/day`}
        trend="neutral"
      />
      <MetricChart
        label="Workers"
        value={workers.total}
        sub={`${workers.busy} busy · ${workers.idle} idle`}
        trend={workers.busy > 0 ? "up" : "neutral"}
      />
    </div>
  );
}
