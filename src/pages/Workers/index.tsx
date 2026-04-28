import { useWorkerList } from "@/hooks/useWorkers";
import { useWorkersStore } from "@/store/workers.store";
import WorkerStatus from "@/components/features/WorkerStatus";
import { cn } from "@/utils/cn";
import type { WorkerStatus as WorkerStatusType } from "@/types/api.types";

const FILTERS: Array<{ label: string; value: WorkerStatusType | undefined }> = [
  { label: "All", value: undefined },
  { label: "Busy", value: "busy" },
  { label: "Idle", value: "idle" },
  { label: "Stopped", value: "stopped" },
];

export default function WorkersPage() {
  const { data: workers, isLoading, isError } = useWorkerList();
  const { statusFilter, setStatusFilter } = useWorkersStore();

  const busy = workers?.filter((w) => w.status === "busy").length ?? 0;
  const idle = workers?.filter((w) => w.status === "idle").length ?? 0;
  const total = workers?.length ?? 0;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
          Workers
        </h1>
        {workers && (
          <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
            {total} workers — {busy} busy · {idle} idle
          </p>
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-1.5">
        {FILTERS.map(({ label, value }) => (
          <button
            key={label}
            onClick={() => setStatusFilter(value)}
            className={cn(
              "px-3 py-1 rounded-full text-xs font-medium transition-colors",
              statusFilter === value
                ? "bg-[var(--color-brand)] text-white"
                : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-36 rounded-lg bg-gray-100 dark:bg-gray-800 animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Error */}
      {isError && (
        <div className="rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-4 text-sm text-red-700 dark:text-red-400">
          Failed to load workers. The backend may be unavailable.
        </div>
      )}

      {/* Worker grid */}
      {workers && (
        <>
          {workers.length === 0 ? (
            <div className="text-center py-16 text-sm text-gray-500 dark:text-gray-400">
              No workers found.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {workers.map((worker) => (
                <WorkerStatus key={worker.id} worker={worker} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
