import { apiClient } from "./client";
import type { Worker, WorkerListQuery } from "@/types/api.types";

export const workersApi = {
  list: (query?: WorkerListQuery) =>
    apiClient.get<Worker[]>("/workers", query as Record<string, string | number | boolean | undefined>),
};
