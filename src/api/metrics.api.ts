import { apiClient } from "./client";
import type { QueueMetrics } from "@/types/api.types";

export const metricsApi = {
  get: () => apiClient.get<QueueMetrics>("/metrics"),
};
