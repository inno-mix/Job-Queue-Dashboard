import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import JobCard from "@/components/features/JobCard";
import { mockJob } from "../msw/handlers";

function wrapper({ children }: { children: React.ReactNode }) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
}

describe("JobCard", () => {
  it("renders job type and status badge", () => {
    render(<JobCard job={mockJob} />, { wrapper });
    expect(screen.getByText("send-email")).toBeInTheDocument();
    expect(screen.getByText("pending")).toBeInTheDocument();
    expect(screen.getByText("normal")).toBeInTheDocument();
  });

  it("calls onSelect with job id when card is clicked", async () => {
    const onSelect = vi.fn();
    render(<JobCard job={mockJob} onSelect={onSelect} />, { wrapper });
    await userEvent.click(screen.getByText("send-email"));
    expect(onSelect).toHaveBeenCalledWith(mockJob.id);
  });

  it("shows cancel button for pending job", () => {
    render(<JobCard job={mockJob} />, { wrapper });
    expect(screen.getByLabelText("Cancel job")).toBeInTheDocument();
  });

  it("shows retry button for failed job", () => {
    render(<JobCard job={{ ...mockJob, status: "failed" }} />, { wrapper });
    expect(screen.getByLabelText("Retry job")).toBeInTheDocument();
  });

  it("shows no action buttons for completed job", () => {
    render(<JobCard job={{ ...mockJob, status: "completed" }} />, { wrapper });
    expect(screen.queryByLabelText("Cancel job")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Retry job")).not.toBeInTheDocument();
  });

  it("shows error message when present", () => {
    render(
      <JobCard job={{ ...mockJob, status: "failed", errorMessage: "timeout" }} />,
      { wrapper },
    );
    expect(screen.getByText("timeout")).toBeInTheDocument();
  });
});
