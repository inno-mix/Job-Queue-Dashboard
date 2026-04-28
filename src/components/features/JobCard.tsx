import { RotateCcw, X, Clock, Tag } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { useCancelJob, useRetryJob } from "@/hooks/useJobs";
import { formatRelative, jobDuration } from "@/utils/formatters";
import type { Job } from "@/types/api.types";

export interface JobCardProps {
  job: Job;
  onSelect?: (id: string) => void;
}

export default function JobCard({ job, onSelect }: JobCardProps) {
  const { mutate: cancel, isPending: cancelling } = useCancelJob();
  const { mutate: retry, isPending: retrying } = useRetryJob();

  const canCancel = job.status === "pending" || job.status === "running";
  const canRetry = job.status === "failed";

  return (
    <Card
      className="cursor-pointer hover:border-[var(--color-brand)] transition-colors"
      onClick={() => onSelect?.(job.id)}
    >
      <CardContent className="flex items-start gap-3 p-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-sm text-gray-900 dark:text-gray-100 truncate">
              {job.type}
            </span>
            <Badge variant={job.status}>{job.status}</Badge>
            <Badge variant={job.priority}>{job.priority}</Badge>
          </div>

          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 font-mono truncate">
            {job.id}
          </p>

          <div className="mt-2 flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
            <span className="flex items-center gap-1">
              <Clock size={12} aria-hidden="true" />
              {formatRelative(job.createdAt)}
            </span>
            <span className="flex items-center gap-1">
              <Tag size={12} aria-hidden="true" />
              {jobDuration(job.startedAt, job.completedAt, job.failedAt)}
            </span>
            {job.retryCount > 0 && (
              <span className="text-orange-500 dark:text-orange-400">
                retry {job.retryCount}/{job.maxRetries}
              </span>
            )}
          </div>

          {job.errorMessage && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400 truncate">
              {job.errorMessage}
            </p>
          )}
        </div>

        <div
          className="flex items-center gap-1 shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          {canRetry && (
            <Button
              variant="ghost"
              size="sm"
              loading={retrying}
              onClick={() => retry(job.id)}
              aria-label="Retry job"
            >
              <RotateCcw size={14} aria-hidden="true" />
            </Button>
          )}
          {canCancel && (
            <Button
              variant="ghost"
              size="sm"
              loading={cancelling}
              onClick={() => cancel(job.id)}
              aria-label="Cancel job"
            >
              <X size={14} aria-hidden="true" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
