import { useState, useEffect } from "react";
import { useMetrics } from "./useMetrics";

export interface MetricsSnapshot {
  time: number;
  label: string;
  successRate: number;
  throughput: number;
  pending: number;
  running: number;
  completed: number;
  failed: number;
}

const MAX_POINTS = 30;

function toLabel(ts: number): string {
  return new Date(ts).toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function useMetricsHistory() {
  const { data } = useMetrics();
  const [history, setHistory] = useState<MetricsSnapshot[]>([]);

  useEffect(() => {
    if (!data) return;
    const now = Date.now();
    setHistory((prev) => {
      const point: MetricsSnapshot = {
        time: now,
        label: toLabel(now),
        successRate: Number((data.successRate * 100).toFixed(1)),
        throughput: data.throughput.lastHour,
        pending: data.counts.pending,
        running: data.counts.running,
        completed: data.counts.completed,
        failed: data.counts.failed,
      };
      return [...prev, point].slice(-MAX_POINTS);
    });
  }, [data]);

  return history;
}
