import { apiClient } from "./client";
import type { Document, DocumentListResult } from "@/types/api.types";

export const documentsApi = {
  list: () =>
    apiClient.get<DocumentListResult>("/documents"),

  getById: (id: string) =>
    apiClient.get<Document>(`/documents/${id}`),

  upload: (file: File, onProgress?: (pct: number) => void) => {
    const formData = new FormData();
    formData.append("file", file);

    // XHR for progress reporting; falls back to apiClient.upload when no handler needed
    if (!onProgress) {
      return apiClient.upload<Document>("/documents", formData);
    }

    return new Promise<Document>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", `${import.meta.env["VITE_API_URL"] as string}/documents`);

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
      };

      xhr.onload = () => {
        try {
          const json = JSON.parse(xhr.responseText) as
            | { success: true; data: Document }
            | { success: false; error: { code: string; message: string } };
          if (json.success) {
            resolve(json.data);
          } else {
            reject(new Error(json.error.message));
          }
        } catch {
          reject(new Error("Upload failed"));
        }
      };

      xhr.onerror = () => reject(new Error("Network error during upload"));
      xhr.send(formData);
    });
  },

  delete: (id: string) =>
    apiClient.delete<{ id: string }>(`/documents/${id}`),
};
