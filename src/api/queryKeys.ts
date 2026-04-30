import type { JobListQuery, WorkerListQuery } from "@/types/api.types";

export const jobKeys = {
  all: ["jobs"] as const,
  lists: () => [...jobKeys.all, "list"] as const,
  list: (query?: JobListQuery) => [...jobKeys.lists(), query] as const,
  detail: (id: string) => [...jobKeys.all, "detail", id] as const,
};

export const workerKeys = {
  all: ["workers"] as const,
  lists: () => [...workerKeys.all, "list"] as const,
  list: (query?: WorkerListQuery) => [...workerKeys.lists(), query] as const,
};

export const metricKeys = {
  all: ["metrics"] as const,
  current: () => [...metricKeys.all, "current"] as const,
};

export const documentKeys = {
  all: ["documents"] as const,
  lists: () => [...documentKeys.all, "list"] as const,
  detail: (id: string) => [...documentKeys.all, "detail", id] as const,
};

export const aiMetricKeys = {
  all: ["ai-metrics"] as const,
  current: () => [...aiMetricKeys.all, "current"] as const,
  daily: () => [...aiMetricKeys.all, "daily"] as const,
};
