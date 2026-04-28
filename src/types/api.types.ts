// Mirrors ../job-queue-api/src/types/api.types.ts and models exactly

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

// ---- Enums ----

export type JobStatus =
  | "pending"
  | "running"
  | "completed"
  | "failed"
  | "cancelled";

export type JobPriority = "low" | "normal" | "high" | "critical";

export type WorkerStatus = "idle" | "busy" | "stopped";

// ---- Job ----

export interface Job {
  id: string;
  type: string;
  payload: Record<string, unknown>;
  status: JobStatus;
  priority: JobPriority;
  maxRetries: number;
  retryCount: number;
  runAt: string | null;
  startedAt: string | null;
  completedAt: string | null;
  failedAt: string | null;
  errorMessage: string | null;
  lockedAt: string | null;
  lockedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface JobListResult {
  jobs: Job[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CreateJobPayload {
  type: string;
  payload: Record<string, unknown>;
  priority?: JobPriority;
  maxRetries?: number;
  runAt?: string;
}

export interface JobListQuery {
  status?: JobStatus | undefined;
  priority?: JobPriority | undefined;
  type?: string | undefined;
  page?: number;
  limit?: number;
}

// ---- Worker ----

export interface Worker {
  id: string;
  status: WorkerStatus;
  currentJobId: string | null;
  processedCount: number;
  failedCount: number;
  startedAt: string;
  lastHeartbeatAt: string;
}

export interface WorkerListQuery {
  status?: WorkerStatus;
}

// ---- Metrics ----

export interface QueueMetrics {
  counts: {
    pending: number;
    running: number;
    completed: number;
    failed: number;
    cancelled: number;
    total: number;
  };
  successRate: number;
  avgDurationMs: number | null;
  oldestPendingJobAge: number | null;
  topJobTypes: Array<{ type: string; count: number }>;
  throughput: {
    lastHour: number;
    lastDay: number;
  };
  workers: {
    total: number;
    idle: number;
    busy: number;
  };
}
