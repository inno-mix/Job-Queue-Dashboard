import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { documentsApi } from "@/api/documents.api";
import { documentKeys } from "@/api/queryKeys";
import { useUiStore } from "@/store/ui.store";

export function useDocumentList() {
  return useQuery({
    queryKey: documentKeys.lists(),
    queryFn: () => documentsApi.list(),
    retry: 1,
  });
}

export function useUploadDocument() {
  const queryClient = useQueryClient();
  const addToast = useUiStore((s) => s.addToast);

  return useMutation({
    mutationFn: ({
      file,
      onProgress,
    }: {
      file: File;
      onProgress?: (pct: number) => void;
    }) => documentsApi.upload(file, onProgress),

    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: documentKeys.lists() });
      addToast({ variant: "success", title: "Document uploaded" });
    },

    onError: () => {
      addToast({ variant: "error", title: "Upload failed" });
    },
  });
}

export function useDeleteDocument() {
  const queryClient = useQueryClient();
  const addToast = useUiStore((s) => s.addToast);

  return useMutation({
    mutationFn: (id: string) => documentsApi.delete(id),

    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: documentKeys.lists() });
      addToast({ variant: "success", title: "Document deleted" });
    },

    onError: () => {
      addToast({ variant: "error", title: "Failed to delete document" });
    },
  });
}
