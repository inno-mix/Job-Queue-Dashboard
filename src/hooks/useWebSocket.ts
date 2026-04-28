import { useEffect } from "react";
import { io, type Socket } from "socket.io-client";
import { useQueryClient } from "@tanstack/react-query";
import { env } from "@/config/env";
import { useUiStore } from "@/store/ui.store";
import { jobKeys, workerKeys, metricKeys } from "@/api/queryKeys";
import type { Job, Worker, QueueMetrics } from "@/types/api.types";

interface ServerToClientEvents {
  "job:created": (job: Job) => void;
  "job:status": (job: Job) => void;
  "job:completed": (job: Job) => void;
  "job:failed": (job: Job) => void;
  "metrics:update": (metrics: QueueMetrics) => void;
  "worker:update": (worker: Worker) => void;
}

type AppSocket = Socket<ServerToClientEvents>;

export function useWebSocket() {
  const queryClient = useQueryClient();
  const setWsStatus = useUiStore((s) => s.setWsStatus);
  const addToast = useUiStore((s) => s.addToast);

  useEffect(() => {
    const socket: AppSocket = io(env.wsUrl, {
      reconnectionDelay: 1000,
      reconnectionDelayMax: 30_000,
    });

    socket.on("connect", () => setWsStatus("connected"));
    socket.on("disconnect", () => setWsStatus("disconnected"));
    socket.on("connect_error", () => setWsStatus("error"));
    socket.io.on("reconnect_attempt", () => setWsStatus("connecting"));

    socket.on("job:created", () => {
      void queryClient.invalidateQueries({ queryKey: jobKeys.lists() });
    });

    socket.on("job:status", (job) => {
      queryClient.setQueryData(jobKeys.detail(job.id), job);
      void queryClient.invalidateQueries({ queryKey: jobKeys.lists() });
    });

    socket.on("job:completed", (job) => {
      queryClient.setQueryData(jobKeys.detail(job.id), job);
      void queryClient.invalidateQueries({ queryKey: jobKeys.lists() });
      addToast({
        variant: "success",
        title: "Job completed",
        description: `${job.type} finished successfully`,
      });
    });

    socket.on("job:failed", (job) => {
      queryClient.setQueryData(jobKeys.detail(job.id), job);
      void queryClient.invalidateQueries({ queryKey: jobKeys.lists() });
      addToast({
        variant: "error",
        title: "Job failed",
        description: job.errorMessage ?? job.type,
      });
    });

    socket.on("metrics:update", (metrics) => {
      queryClient.setQueryData(metricKeys.current(), metrics);
    });

    socket.on("worker:update", (worker) => {
      queryClient.setQueriesData<Worker[]>(
        { queryKey: workerKeys.lists() },
        (prev) =>
          prev?.map((w) => (w.id === worker.id ? worker : w)) ?? prev,
      );
    });

    setWsStatus("connecting");

    return () => {
      socket.disconnect();
    };
  }, [queryClient, setWsStatus, addToast]);
}
