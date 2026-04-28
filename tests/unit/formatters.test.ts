import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  formatDate,
  formatRelative,
  formatDuration,
  jobDuration,
} from "@/utils/formatters";

describe("formatDate", () => {
  it("returns — for null", () => expect(formatDate(null)).toBe("—"));
  it("returns — for undefined", () => expect(formatDate(undefined)).toBe("—"));
  it("returns a non-empty string for a valid date", () => {
    expect(formatDate("2026-04-29T10:00:00.000Z")).toBeTruthy();
  });
});

describe("formatRelative", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("returns — for null", () => expect(formatRelative(null)).toBe("—"));

  it("shows seconds for recent timestamps", () => {
    vi.setSystemTime(new Date("2026-04-29T10:00:30.000Z"));
    expect(formatRelative("2026-04-29T10:00:00.000Z")).toBe("30s ago");
  });

  it("shows minutes", () => {
    vi.setSystemTime(new Date("2026-04-29T10:05:00.000Z"));
    expect(formatRelative("2026-04-29T10:00:00.000Z")).toBe("5m ago");
  });

  it("shows hours", () => {
    vi.setSystemTime(new Date("2026-04-29T13:00:00.000Z"));
    expect(formatRelative("2026-04-29T10:00:00.000Z")).toBe("3h ago");
  });

  it("shows days", () => {
    vi.setSystemTime(new Date("2026-05-02T10:00:00.000Z"));
    expect(formatRelative("2026-04-29T10:00:00.000Z")).toBe("3d ago");
  });
});

describe("formatDuration", () => {
  it("returns — for null", () => expect(formatDuration(null)).toBe("—"));
  it("formats milliseconds", () => expect(formatDuration(500)).toBe("500ms"));
  it("formats seconds", () => expect(formatDuration(2500)).toBe("2.5s"));
  it("formats minutes", () => expect(formatDuration(90_000)).toBe("1m 30s"));
});

describe("jobDuration", () => {
  it("returns — when startedAt is null", () => {
    expect(jobDuration(null, "2026-04-29T10:01:00.000Z", null)).toBe("—");
  });

  it("uses completedAt when available", () => {
    expect(
      jobDuration(
        "2026-04-29T10:00:00.000Z",
        "2026-04-29T10:00:02.000Z",
        null,
      ),
    ).toBe("2.0s");
  });

  it("falls back to failedAt", () => {
    expect(
      jobDuration(
        "2026-04-29T10:00:00.000Z",
        null,
        "2026-04-29T10:00:05.000Z",
      ),
    ).toBe("5.0s");
  });
});
