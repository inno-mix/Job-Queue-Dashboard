import { apiClient } from "./client";
import type { AiMetrics, AiMetricsDaily } from "@/types/api.types";

export const aiMetricsApi = {
  get: () =>
    apiClient.get<AiMetrics>("/ai-metrics"),

  daily: () =>
    apiClient.get<AiMetricsDaily[]>("/ai-metrics/daily"),
};
