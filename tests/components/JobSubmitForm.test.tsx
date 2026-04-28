import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import JobSubmitForm from "@/components/features/JobSubmitForm";

function wrapper({ children }: { children: React.ReactNode }) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
}

describe("JobSubmitForm", () => {
  it("renders all fields", () => {
    render(<JobSubmitForm />, { wrapper });
    expect(screen.getByPlaceholderText("e.g. send-email")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("{}")).toBeInTheDocument();
    expect(screen.getByRole("combobox")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Submit job" })).toBeInTheDocument();
  });

  it("shows validation error when type is empty", async () => {
    render(<JobSubmitForm />, { wrapper });
    await userEvent.click(screen.getByRole("button", { name: "Submit job" }));
    expect(await screen.findByText("Required")).toBeInTheDocument();
  });

  it("shows validation error for invalid JSON payload", async () => {
    render(<JobSubmitForm />, { wrapper });
    await userEvent.clear(screen.getByPlaceholderText("{}"));
    await userEvent.type(screen.getByPlaceholderText("{}"), "not-json");
    await userEvent.type(screen.getByPlaceholderText("e.g. send-email"), "test");
    await userEvent.click(screen.getByRole("button", { name: "Submit job" }));
    expect(await screen.findByText("Must be valid JSON")).toBeInTheDocument();
  });

  it("calls onSuccess after successful submission", async () => {
    const onSuccess = vi.fn();
    render(<JobSubmitForm onSuccess={onSuccess} />, { wrapper });
    await userEvent.type(screen.getByPlaceholderText("e.g. send-email"), "send-email");
    await userEvent.click(screen.getByRole("button", { name: "Submit job" }));
    await waitFor(() => expect(onSuccess).toHaveBeenCalledOnce());
  });

  it("resets form when Reset is clicked", async () => {
    render(<JobSubmitForm />, { wrapper });
    const typeInput = screen.getByPlaceholderText("e.g. send-email");
    await userEvent.type(typeInput, "some-job");
    await userEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(typeInput).toHaveValue("");
  });
});
