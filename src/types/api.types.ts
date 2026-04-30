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

// ---- Document ----

export interface Document {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  chunkCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentListResult {
  documents: Document[];
  total: number;
}

// ---- AI Job Log ----

export interface AiJobLog {
  id: string;
  jobId: string;
  provider: string;
  model: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  estimatedCostUsd: number;
  evalFaithfulness: number | null;
  evalRelevance: number | null;
  evalCompleteness: number | null;
  durationMs: number;
  createdAt: string;
}

// ---- AI Metrics ----

export interface AiMetrics {
  totalJobs: number;
  totalTokens: number;
  totalCostUsd: number;
  avgFaithfulness: number | null;
  avgRelevance: number | null;
  avgCompleteness: number | null;
  byProvider: Array<{
    provider: string;
    model: string;
    jobCount: number;
    totalTokens: number;
    totalCostUsd: number;
  }>;
}

export interface AiMetricsDaily {
  date: string;
  jobCount: number;
  totalTokens: number;
  totalCostUsd: number;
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
