import { Search, X } from "lucide-react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { useJobsStore } from "@/store/jobs.store";
import { cn } from "@/utils/cn";
import type { JobStatus, JobPriority } from "@/types/api.types";

const STATUSES: JobStatus[] = [
  "pending",
  "running",
  "completed",
  "failed",
  "cancelled",
];
const PRIORITIES: JobPriority[] = ["low", "normal", "high", "critical"];

export default function JobFilters() {
  const { filters, setFilters, resetFilters } = useJobsStore();
  const hasActiveFilters =
    filters.status !== undefined ||
    filters.priority !== undefined ||
    (filters.type !== undefined && filters.type !== "");

  return (
    <div className="space-y-3">
      {/* Status tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 py-1 scrollbar-none">
        <button
          onClick={() => setFilters({ status: undefined })}
          className={cn(
            "px-3 py-1 rounded-full text-xs font-medium transition-colors",
            filters.status === undefined
              ? "bg-[var(--color-brand)] text-white"
              : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700",
          )}
        >
          All
        </button>
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setFilters({ status: s })}
            className={cn(
              "px-3 py-1 rounded-full text-xs font-medium transition-colors",
              filters.status === s
                ? "ring-2 ring-offset-1 ring-[var(--color-brand)]"
                : "hover:opacity-80",
            )}
          >
            <Badge variant={s}>{s}</Badge>
          </button>
        ))}
      </div>

      {/* Priority + type + reset row */}
      <div className="flex items-center gap-2 flex-wrap">
        <select
          value={filters.priority ?? ""}
          onChange={(e) =>
            setFilters({
              priority: (e.target.value as JobPriority) || undefined,
            })
          }
          className="h-8 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-xs px-2 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]"
        >
          <option value="">All priorities</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <div className="relative flex-1 min-w-40">
          <Search
            size={13}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            placeholder="Filter by type…"
            value={filters.type ?? ""}
            onChange={(e) => setFilters({ type: e.target.value || undefined })}
            className="w-full h-8 pl-7 pr-3 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-xs text-gray-700 dark:text-gray-300 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]"
          />
        </div>

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={resetFilters}>
            <X size={13} aria-hidden="true" />
            Clear
          </Button>
        )}
      </div>
    </div>
  );
}
