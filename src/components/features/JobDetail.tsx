import { RotateCcw, X } from "lucide-react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { useJobDetail, useCancelJob, useRetryJob } from "@/hooks/useJobs";
import { formatDate, formatDuration } from "@/utils/formatters";

interface JobDetailProps {
  jobId: string;
}

export default function JobDetail({ jobId }: JobDetailProps) {
  const { data: job, isLoading, isError } = useJobDetail(jobId);
  const { mutate: cancel, isPending: cancelling } = useCancelJob();
  const { mutate: retry, isPending: retrying } = useRetryJob();

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-6 rounded bg-gray-100 dark:bg-gray-800 animate-pulse" />
        ))}
      </div>
    );
  }

  if (isError || !job) {
    return (
      <p className="text-sm text-red-600 dark:text-red-400">
        Failed to load job details.
      </p>
    );
  }

  const canCancel = job.status === "pending" || job.status === "running";
  const canRetry = job.status === "failed";

  return (
    <div className="space-y-5">
      {/* Status row */}
      <div className="flex items-center gap-2 flex-wrap">
        <Badge variant={job.status}>{job.status}</Badge>
        <Badge variant={job.priority}>{job.priority}</Badge>
        {job.retryCount > 0 && (
          <span className="text-xs text-orange-500 dark:text-orange-400">
            retry {job.retryCount} / {job.maxRetries}
          </span>
        )}
      </div>

      {/* Fields */}
      <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
        <Row label="Job ID">
          <span className="font-mono text-xs break-all">{job.id}</span>
        </Row>
        <Row label="Type">{job.type}</Row>
        <Row label="Created">{formatDate(job.createdAt)}</Row>
        <Row label="Run at">{formatDate(job.runAt)}</Row>
        <Row label="Started">{formatDate(job.startedAt)}</Row>
        <Row label="Duration">
          {formatDuration(
            job.startedAt
              ? new Date(job.completedAt ?? job.failedAt ?? new Date()).getTime() -
                  new Date(job.startedAt).getTime()
              : null,
          )}
        </Row>
        <Row label="Completed">{formatDate(job.completedAt)}</Row>
        <Row label="Failed at">{formatDate(job.failedAt)}</Row>
        {job.lockedBy && <Row label="Worker">{job.lockedBy}</Row>}
      </dl>

      {/* Error */}
      {job.errorMessage && (
        <div className="rounded-md bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 px-3 py-2">
          <p className="text-xs font-medium text-red-700 dark:text-red-400 mb-0.5">
            Error
          </p>
          <p className="text-xs text-red-600 dark:text-red-300 font-mono whitespace-pre-wrap break-all">
            {job.errorMessage}
          </p>
        </div>
      )}

      {/* Payload */}
      <div>
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
          Payload
        </p>
        <pre className="text-xs bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md p-3 overflow-auto max-h-48 text-gray-800 dark:text-gray-200">
          {JSON.stringify(job.payload, null, 2)}
        </pre>
      </div>

      {/* Actions */}
      {(canCancel || canRetry) && (
        <div className="flex gap-2 pt-1">
          {canRetry && (
            <Button
              variant="secondary"
              size="sm"
              loading={retrying}
              onClick={() => retry(job.id)}
            >
              <RotateCcw size={14} aria-hidden="true" />
              Retry
            </Button>
          )}
          {canCancel && (
            <Button
              variant="danger"
              size="sm"
              loading={cancelling}
              onClick={() => cancel(job.id)}
            >
              <X size={14} aria-hidden="true" />
              Cancel
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt className="text-xs text-gray-500 dark:text-gray-400">{label}</dt>
      <dd className="mt-0.5 text-gray-900 dark:text-gray-100">{children}</dd>
    </div>
  );
}
