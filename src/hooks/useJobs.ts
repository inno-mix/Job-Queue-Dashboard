import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { jobsApi } from "@/api/jobs.api";
import { jobKeys } from "@/api/queryKeys";
import { useJobsStore } from "@/store/jobs.store";
import { useUiStore } from "@/store/ui.store";
import type { CreateJobPayload, Job, JobListResult } from "@/types/api.types";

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
  const addToast = useUiStore((s) => s.addToast);

  return useMutation({
    mutationFn: (id: string) => jobsApi.cancel(id),

    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: jobKeys.detail(id) });
      await queryClient.cancelQueries({ queryKey: jobKeys.lists() });

      const previousJob = queryClient.getQueryData<Job>(jobKeys.detail(id));
      const previousLists = queryClient.getQueriesData<JobListResult>({
        queryKey: jobKeys.lists(),
      });

      queryClient.setQueryData<Job>(jobKeys.detail(id), (old) =>
        old ? { ...old, status: "cancelled" } : old,
      );
      queryClient.setQueriesData<JobListResult>(
        { queryKey: jobKeys.lists() },
        (old) =>
          old
            ? {
                ...old,
                jobs: old.jobs.map((j) =>
                  j.id === id ? { ...j, status: "cancelled" } : j,
                ),
              }
            : old,
      );

      return { previousJob, previousLists };
    },

    onError: (_err, id, context) => {
      if (context?.previousJob) {
        queryClient.setQueryData(jobKeys.detail(id), context.previousJob);
      }
      for (const [key, data] of context?.previousLists ?? []) {
        queryClient.setQueryData(key, data);
      }
      addToast({ variant: "error", title: "Failed to cancel job" });
    },

    onSuccess: (updatedJob) => {
      queryClient.setQueryData(jobKeys.detail(updatedJob.id), updatedJob);
    },

    onSettled: (_data, _err, id) => {
      void queryClient.invalidateQueries({ queryKey: jobKeys.detail(id) });
      void queryClient.invalidateQueries({ queryKey: jobKeys.lists() });
    },
  });
}

export function useRetryJob() {
  const queryClient = useQueryClient();
  const addToast = useUiStore((s) => s.addToast);

  return useMutation({
    mutationFn: (id: string) => jobsApi.retry(id),

    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: jobKeys.detail(id) });
      await queryClient.cancelQueries({ queryKey: jobKeys.lists() });

      const previousJob = queryClient.getQueryData<Job>(jobKeys.detail(id));
      const previousLists = queryClient.getQueriesData<JobListResult>({
        queryKey: jobKeys.lists(),
      });

      queryClient.setQueryData<Job>(jobKeys.detail(id), (old) =>
        old ? { ...old, status: "pending", retryCount: old.retryCount + 1 } : old,
      );
      queryClient.setQueriesData<JobListResult>(
        { queryKey: jobKeys.lists() },
        (old) =>
          old
            ? {
                ...old,
                jobs: old.jobs.map((j) =>
                  j.id === id
                    ? { ...j, status: "pending", retryCount: j.retryCount + 1 }
                    : j,
                ),
              }
            : old,
      );

      return { previousJob, previousLists };
    },

    onError: (_err, id, context) => {
      if (context?.previousJob) {
        queryClient.setQueryData(jobKeys.detail(id), context.previousJob);
      }
      for (const [key, data] of context?.previousLists ?? []) {
        queryClient.setQueryData(key, data);
      }
      addToast({ variant: "error", title: "Failed to retry job" });
    },

    onSuccess: (updatedJob) => {
      queryClient.setQueryData(jobKeys.detail(updatedJob.id), updatedJob);
    },

    onSettled: (_data, _err, id) => {
      void queryClient.invalidateQueries({ queryKey: jobKeys.detail(id) });
      void queryClient.invalidateQueries({ queryKey: jobKeys.lists() });
    },
  });
}
