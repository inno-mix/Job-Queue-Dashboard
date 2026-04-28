import { create } from "zustand";
import type { WorkerStatus } from "@/types/api.types";

interface WorkersState {
  statusFilter: WorkerStatus | undefined;
  setStatusFilter: (status: WorkerStatus | undefined) => void;
}

export const useWorkersStore = create<WorkersState>((set) => ({
  statusFilter: undefined,
  setStatusFilter: (statusFilter) => set({ statusFilter }),
}));
