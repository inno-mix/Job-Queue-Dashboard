import { useQuery } from "@tanstack/react-query";
import { workersApi } from "@/api/workers.api";
import { workerKeys } from "@/api/queryKeys";
import { useWorkersStore } from "@/store/workers.store";

export function useWorkerList() {
  const statusFilter = useWorkersStore((s) => s.statusFilter);
  const query = statusFilter !== undefined ? { status: statusFilter } : undefined;

  return useQuery({
    queryKey: workerKeys.list(query),
    queryFn: () => workersApi.list(query),
    refetchInterval: 15 * 1000,
  });
}
