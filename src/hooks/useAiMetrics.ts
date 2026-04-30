import { useQuery } from "@tanstack/react-query";
import { aiMetricsApi } from "@/api/ai-metrics.api";
import { aiMetricKeys } from "@/api/queryKeys";

export function useAiMetrics() {
  return useQuery({
    queryKey: aiMetricKeys.current(),
    queryFn: () => aiMetricsApi.get(),
    retry: 1,
  });
}

export function useAiMetricsDaily() {
  return useQuery({
    queryKey: aiMetricKeys.daily(),
    queryFn: () => aiMetricsApi.daily(),
    retry: 1,
  });
}
