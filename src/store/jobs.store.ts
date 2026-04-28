import { create } from "zustand";
import type { JobStatus, JobPriority } from "@/types/api.types";

export interface JobFilters {
  status?: JobStatus | undefined;
  priority?: JobPriority | undefined;
  type?: string | undefined;
  page: number;
  limit: number;
}

const DEFAULT_FILTERS: JobFilters = {
  page: 1,
  limit: 20,
};

interface JobsState {
  filters: JobFilters;
  selectedJobId: string | null;
  setFilters: (patch: Partial<JobFilters>) => void;
  resetFilters: () => void;
  setSelectedJobId: (id: string | null) => void;
}

export const useJobsStore = create<JobsState>((set) => ({
  filters: DEFAULT_FILTERS,
  selectedJobId: null,

  setFilters: (patch) =>
    set((state) => ({
      filters: { ...state.filters, ...patch, page: patch.page ?? 1 },
    })),

  resetFilters: () => set({ filters: DEFAULT_FILTERS }),

  setSelectedJobId: (selectedJobId) => set({ selectedJobId }),
}));
