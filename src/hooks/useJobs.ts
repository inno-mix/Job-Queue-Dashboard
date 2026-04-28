import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { jobsApi } from "@/api/jobs.api";
import { jobKeys } from "@/api/queryKeys";
import { useJobsStore } from "@/store/jobs.store";
import type { CreateJobPayload } from "@/types/api.types";

export function useJobList() {
  const filters = useJobsStore((s) => s.filters);

  return useQuery({
    queryKey: jobKeys.list(filters),
    queryFn: () => jobsApi.list(filters),
    // 30s polling as WebSocket fallback per CLAUDE.md
    refetchInterval: 30 * 1000,
  });
}

export function useJobDetail(id: string | null) {
  return useQuery({
    queryKey: jobKeys.detail(id ?? ""),
    queryFn: () => jobsApi.getById(id!),
    enabled: id !== null,
  });
}

export function useCreateJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateJobPayload) => jobsApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: jobKeys.lists() });
    },
  });
}

export function useCancelJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => jobsApi.cancel(id),
    onSuccess: (updatedJob) => {
      queryClient.setQueryData(jobKeys.detail(updatedJob.id), updatedJob);
      void queryClient.invalidateQueries({ queryKey: jobKeys.lists() });
    },
  });
}

export function useRetryJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => jobsApi.retry(id),
    onSuccess: (updatedJob) => {
      queryClient.setQueryData(jobKeys.detail(updatedJob.id), updatedJob);
      void queryClient.invalidateQueries({ queryKey: jobKeys.lists() });
    },
  });
}
