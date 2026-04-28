import { apiClient } from "./client";
import type {
  Job,
  JobListResult,
  JobListQuery,
  CreateJobPayload,
} from "@/types/api.types";

export const jobsApi = {
  list: (query?: JobListQuery) =>
    apiClient.get<JobListResult>("/jobs", query as Record<string, string | number | boolean | undefined>),

  getById: (id: string) =>
    apiClient.get<Job>(`/jobs/${id}`),

  create: (payload: CreateJobPayload) =>
    apiClient.post<Job>("/jobs", payload),

  cancel: (id: string) =>
    apiClient.delete<Job>(`/jobs/${id}`),

  retry: (id: string) =>
    apiClient.post<Job>(`/jobs/${id}/retry`),
};
