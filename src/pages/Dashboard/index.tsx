import { useState } from "react";
import { Plus, ChevronLeft, ChevronRight, Wifi, WifiOff } from "lucide-react";
import { useJobList } from "@/hooks/useJobs";
import { useJobsStore } from "@/store/jobs.store";
import { useUiStore } from "@/store/ui.store";
import JobCard from "@/components/features/JobCard";
import JobDetail from "@/components/features/JobDetail";
import JobFilters from "@/components/features/JobFilters";
import JobSubmitForm from "@/components/features/JobSubmitForm";
import QueueStats from "@/components/features/QueueStats";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";

export default function DashboardPage() {
  const [submitOpen, setSubmitOpen] = useState(false);
  const { data, isLoading, isError } = useJobList();
  const { setFilters, selectedJobId, setSelectedJobId } = useJobsStore();
  const wsStatus = useUiStore((s) => s.wsStatus);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
            Dashboard
          </h1>
          <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
            {wsStatus === "connected" ? (
              <>
                <Wifi size={13} className="text-green-500" aria-hidden="true" />
                Live
              </>
            ) : (
              <>
                <WifiOff size={13} className="text-gray-400" aria-hidden="true" />
                {wsStatus}
              </>
            )}
          </p>
        </div>
        <Button onClick={() => setSubmitOpen(true)}>
          <Plus size={16} aria-hidden="true" />
          Submit job
        </Button>
      </div>

      {/* Live metrics */}
      <QueueStats />

      {/* Filters */}
      <JobFilters />

      {/* Job list */}
      {isLoading && (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-20 rounded-lg bg-gray-100 dark:bg-gray-800 animate-pulse"
            />
          ))}
        </div>
      )}

      {isError && (
        <div className="rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-4 text-sm text-red-700 dark:text-red-400">
          Failed to load jobs. The backend may be unavailable.
        </div>
      )}

      {data && (
        <>
          {data.jobs.length === 0 ? (
            <div className="text-center py-16 text-sm text-gray-500 dark:text-gray-400">
              No jobs found.
            </div>
          ) : (
            <div className="space-y-2">
              {data.jobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  onSelect={setSelectedJobId}
                />
              ))}
            </div>
          )}

          {/* Pagination */}
          {data.totalPages > 1 && (
            <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
              <span>
                Page {data.page} of {data.totalPages} — {data.total} jobs
              </span>
              <div className="flex items-center gap-1">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={data.page <= 1}
                  onClick={() => setFilters({ page: data.page - 1 })}
                >
                  <ChevronLeft size={14} aria-hidden="true" />
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={data.page >= data.totalPages}
                  onClick={() => setFilters({ page: data.page + 1 })}
                >
                  <ChevronRight size={14} aria-hidden="true" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Submit modal */}
      <Modal
        open={submitOpen}
        onClose={() => setSubmitOpen(false)}
        title="Submit job"
        description="Add a new job to the queue"
        size="md"
      >
        <JobSubmitForm onSuccess={() => setSubmitOpen(false)} />
      </Modal>

      {/* Job detail modal */}
      <Modal
        open={selectedJobId !== null}
        onClose={() => setSelectedJobId(null)}
        title="Job details"
        size="md"
      >
        {selectedJobId && <JobDetail jobId={selectedJobId} />}
      </Modal>
    </div>
  );
}
