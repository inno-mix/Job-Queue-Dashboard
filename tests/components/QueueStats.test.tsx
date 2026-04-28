import { describe, it, expect } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import QueueStats from "@/components/features/QueueStats";

function wrapper({ children }: { children: React.ReactNode }) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
}

describe("QueueStats", () => {
  it("renders all metric labels after data loads", async () => {
    render(<QueueStats />, { wrapper });
    await waitFor(() => {
      expect(screen.getByText("Pending")).toBeInTheDocument();
      expect(screen.getByText("Completed")).toBeInTheDocument();
      expect(screen.getByText("Failed")).toBeInTheDocument();
      expect(screen.getByText("Success rate")).toBeInTheDocument();
      expect(screen.getByText("Avg duration")).toBeInTheDocument();
      expect(screen.getByText("Workers")).toBeInTheDocument();
    });
  });

  it("displays metric values from the API", async () => {
    render(<QueueStats />, { wrapper });
    await waitFor(() => {
      expect(screen.getByText("5")).toBeInTheDocument();    // pending count
      expect(screen.getByText("100")).toBeInTheDocument();  // completed count
      expect(screen.getByText("1.5s")).toBeInTheDocument(); // avg duration
      expect(screen.getByText("12/hr · 88/day")).toBeInTheDocument();
    });
  });
});
