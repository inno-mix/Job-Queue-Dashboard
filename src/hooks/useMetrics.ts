import { useQuery } from "@tanstack/react-query";
import { metricsApi } from "@/api/metrics.api";
import { metricKeys } from "@/api/queryKeys";

export function useMetrics() {
  return useQuery({
    queryKey: metricKeys.current(),
    queryFn: () => metricsApi.get(),
    refetchInterval: 30 * 1000,
  });
}
