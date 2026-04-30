import { useEffect, useRef, useState } from "react";
import { env } from "@/config/env";

interface StreamState {
  tokens: string[];
  done: boolean;
  error: string | null;
}

export function useStream(jobId: string | null) {
  const [state, setState] = useState<StreamState>({
    tokens: [],
    done: false,
    error: null,
  });
  const esRef = useRef<EventSource | null>(null);

  useEffect(() => {
    if (!jobId) return;

    setState({ tokens: [], done: false, error: null });

    // Must use direct backend URL — SSE does not work through the Vite proxy
    const es = new EventSource(`${env.apiUrl}/jobs/${jobId}/stream`);
    esRef.current = es;

    es.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data as string) as {
          token?: string;
          done?: boolean;
        };
        if (data.done) {
          setState((prev) => ({ ...prev, done: true }));
          es.close();
        } else if (data.token !== undefined) {
          setState((prev) => ({
            ...prev,
            tokens: [...prev.tokens, data.token!],
          }));
        }
      } catch {
        // ignore malformed events
      }
    };

    es.onerror = () => {
      setState((prev) => ({
        ...prev,
        error: "Stream connection failed",
      }));
      es.close();
    };

    return () => {
      es.close();
    };
  }, [jobId]);

  return state;
}
