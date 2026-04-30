import { env } from "@/config/env";
import type { ApiResponse } from "@/types/api.types";

export class ApiClientError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

type RequestOptions = Omit<RequestInit, "body"> & {
  params?: Record<string, string | number | boolean | undefined>;
  body?: unknown;
};

async function request<T>(
  path: string,
  { params, body, ...init }: RequestOptions = {},
): Promise<T> {
  const url = new URL(`${env.apiUrl}${path}`);

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    }
  }

  const response = await fetch(url.toString(), {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init.headers,
    },
    ...(body !== undefined && { body: JSON.stringify(body) }),
  });

  const json = (await response.json()) as ApiResponse<T>;

  if (!json.success) {
    throw new ApiClientError(
      json.error.code,
      json.error.message,
      json.error.details,
    );
  }

  return json.data;
}

async function upload<T>(path: string, formData: FormData): Promise<T> {
  const url = new URL(`${env.apiUrl}${path}`);

  const response = await fetch(url.toString(), {
    method: "POST",
    body: formData,
    // No Content-Type header — browser sets it with the correct multipart boundary
  });

  const json = (await response.json()) as ApiResponse<T>;

  if (!json.success) {
    throw new ApiClientError(
      json.error.code,
      json.error.message,
      json.error.details,
    );
  }

  return json.data;
}

export const apiClient = {
  get: <T>(path: string, params?: RequestOptions["params"]) =>
    request<T>(path, { method: "GET", ...(params !== undefined && { params }) }),

  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "POST", ...(body !== undefined && { body }) }),

  delete: <T>(path: string) =>
    request<T>(path, { method: "DELETE" }),

  upload: <T>(path: string, formData: FormData) =>
    upload<T>(path, formData),
};
