import { Activity, CheckCircle, XCircle, Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { formatRelative } from "@/utils/formatters";
import { cn } from "@/utils/cn";
import type { Worker } from "@/types/api.types";

export interface WorkerStatusProps {
  worker: Worker;
}

const statusIcon: Record<Worker["status"], React.ElementType> = {
  idle: CheckCircle,
  busy: Activity,
  stopped: XCircle,
};

const statusColor: Record<Worker["status"], string> = {
  idle: "text-green-500",
  busy: "text-blue-500",
  stopped: "text-gray-400",
};

export default function WorkerStatus({ worker }: WorkerStatusProps) {
  const Icon = statusIcon[worker.status];

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Icon
              size={16}
              className={cn(
                statusColor[worker.status],
                worker.status === "busy" && "animate-pulse",
              )}
              aria-hidden="true"
            />
            <span className="font-mono text-xs text-gray-500 dark:text-gray-400 truncate">
              {worker.id}
            </span>
          </div>
          <Badge
            variant={
              worker.status === "idle"
                ? "completed"
                : worker.status === "busy"
                  ? "running"
                  : "cancelled"
            }
          >
            {worker.status}
          </Badge>
        </div>

        {worker.currentJobId && (
          <p className="mt-2 text-xs text-gray-600 dark:text-gray-400 font-mono truncate">
            Processing: {worker.currentJobId}
          </p>
        )}

        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <Stat label="Processed" value={worker.processedCount} />
          <Stat
            label="Failed"
            value={worker.failedCount}
            className={
              worker.failedCount > 0
                ? "text-red-600 dark:text-red-400"
                : undefined
            }
          />
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Heartbeat</p>
            <p className="mt-0.5 text-xs text-gray-700 dark:text-gray-300 flex items-center justify-center gap-1">
              <Clock size={10} aria-hidden="true" />
              {formatRelative(worker.lastHeartbeatAt)}
            </p>
          </div>
        </div>

        <p className="mt-2 text-xs text-gray-400 dark:text-gray-500">
          Up since {formatRelative(worker.startedAt)}
        </p>
      </CardContent>
    </Card>
  );
}

function Stat({
  label,
  value,
  className,
}: {
  label: string;
  value: number;
  className?: string | undefined;
}) {
  return (
    <div>
      <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
      <p
        className={cn(
          "mt-0.5 text-sm font-semibold tabular-nums text-gray-900 dark:text-gray-100",
          className,
        )}
      >
        {value}
      </p>
    </div>
  );
}
