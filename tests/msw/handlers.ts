import { http, HttpResponse } from "msw";
import type { Job, Worker, QueueMetrics, JobListResult } from "@/types/api.types";

const BASE = "http://localhost:3000";

export const mockJob: Job = {
  id: "11111111-1111-1111-1111-111111111111",
  type: "send-email",
  payload: { to: "test@example.com" },
  status: "pending",
  priority: "normal",
  maxRetries: 3,
  retryCount: 0,
  runAt: null,
  startedAt: null,
  completedAt: null,
  failedAt: null,
  errorMessage: null,
  lockedAt: null,
  lockedBy: null,
  createdAt: "2026-04-29T10:00:00.000Z",
  updatedAt: "2026-04-29T10:00:00.000Z",
};

export const mockWorker: Worker = {
  id: "worker-1",
  status: "idle",
  currentJobId: null,
  processedCount: 42,
  failedCount: 2,
  startedAt: "2026-04-29T08:00:00.000Z",
  lastHeartbeatAt: "2026-04-29T10:00:00.000Z",
};

export const mockMetrics: QueueMetrics = {
  counts: { pending: 5, running: 2, completed: 100, failed: 3, cancelled: 1, total: 111 },
  successRate: 0.97,
  avgDurationMs: 1500,
  oldestPendingJobAge: 60000,
  topJobTypes: [{ type: "send-email", count: 50 }],
  throughput: { lastHour: 12, lastDay: 88 },
  workers: { total: 3, idle: 2, busy: 1 },
};

export const mockJobList: JobListResult = {
  jobs: [mockJob],
  total: 1,
  page: 1,
  limit: 20,
  totalPages: 1,
};

export const handlers = [
  http.get(`${BASE}/jobs`, () =>
    HttpResponse.json({ success: true, data: mockJobList }),
  ),
  http.get(`${BASE}/jobs/:id`, ({ params }) =>
    HttpResponse.json({
      success: true,
      data: { ...mockJob, id: params["id"] as string },
    }),
  ),
  http.post(`${BASE}/jobs`, () =>
    HttpResponse.json({ success: true, data: mockJob }, { status: 201 }),
  ),
  http.delete(`${BASE}/jobs/:id`, ({ params }) =>
    HttpResponse.json({
      success: true,
      data: { ...mockJob, id: params["id"] as string, status: "cancelled" },
    }),
  ),
  http.post(`${BASE}/jobs/:id/retry`, ({ params }) =>
    HttpResponse.json({
      success: true,
      data: { ...mockJob, id: params["id"] as string, status: "pending" },
    }),
  ),
  http.get(`${BASE}/workers`, () =>
    HttpResponse.json({ success: true, data: [mockWorker] }),
  ),
  http.get(`${BASE}/metrics`, () =>
    HttpResponse.json({ success: true, data: mockMetrics }),
  ),
];
