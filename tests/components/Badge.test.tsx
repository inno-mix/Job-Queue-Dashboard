import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import Badge from "@/components/ui/Badge";

describe("Badge", () => {
  it("renders its text", () => {
    render(<Badge>pending</Badge>);
    expect(screen.getByText("pending")).toBeInTheDocument();
  });

  it("applies variant class for each job status", () => {
    const { rerender } = render(<Badge variant="completed">completed</Badge>);
    expect(screen.getByText("completed")).toHaveClass("text-green-800");

    rerender(<Badge variant="failed">failed</Badge>);
    expect(screen.getByText("failed")).toHaveClass("text-red-800");

    rerender(<Badge variant="running">running</Badge>);
    expect(screen.getByText("running")).toHaveClass("text-blue-800");
  });
});
