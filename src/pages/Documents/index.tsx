import { useState } from "react";
import { FileText, Trash2 } from "lucide-react";
import { useDocumentList, useUploadDocument, useDeleteDocument } from "@/hooks/useDocuments";
import { DocumentUploader } from "@/components/features/DocumentUploader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import type { Document } from "@/types/api.types";

export default function DocumentsPage() {
  const { data, isLoading, isError } = useDocumentList();
  const uploadMutation = useUploadDocument();
  const deleteMutation = useDeleteDocument();
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const documents = data?.documents ?? [];

  function handleUpload(file: File, onProgress: (pct: number) => void) {
    uploadMutation.mutate({ file, onProgress });
  }

  function handleDelete(id: string) {
    if (confirmDeleteId === id) {
      deleteMutation.mutate(id);
      setConfirmDeleteId(null);
    } else {
      setConfirmDeleteId(id);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
          Documents
        </h1>
        <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
          Upload documents for RAG-based AI jobs
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upload document</CardTitle>
        </CardHeader>
        <CardContent>
          <DocumentUploader
            onUpload={handleUpload}
            uploading={uploadMutation.isPending}
          />
        </CardContent>
      </Card>

      {isError && (
        <div className="rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-4 text-sm text-red-700 dark:text-red-400">
          Failed to load documents. The backend Phase 3 endpoints may not be available yet.
        </div>
      )}

      {isLoading && (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-16 rounded-lg bg-gray-100 dark:bg-gray-800 animate-pulse"
            />
          ))}
        </div>
      )}

      {!isLoading && !isError && (
        <Card>
          <CardHeader>
            <CardTitle>
              {documents.length > 0
                ? `${documents.length} document${documents.length === 1 ? "" : "s"}`
                : "No documents yet"}
            </CardTitle>
          </CardHeader>
          {documents.length > 0 && (
            <CardContent className="p-0">
              <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                {documents.map((doc) => (
                  <DocumentRow
                    key={doc.id}
                    document={doc}
                    onDelete={handleDelete}
                    confirmingDelete={confirmDeleteId === doc.id}
                    deleting={deleteMutation.isPending && deleteMutation.variables === doc.id}
                  />
                ))}
              </ul>
            </CardContent>
          )}
        </Card>
      )}
    </div>
  );
}

function DocumentRow({
  document: doc,
  onDelete,
  confirmingDelete,
  deleting,
}: {
  document: Document;
  onDelete: (id: string) => void;
  confirmingDelete: boolean;
  deleting: boolean;
}) {
  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <FileText
        size={18}
        className="shrink-0 text-gray-400 dark:text-gray-500"
        aria-hidden="true"
      />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
          {doc.name}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {(doc.sizeBytes / 1024).toFixed(1)} KB · {doc.chunkCount} chunks ·{" "}
          {doc.mimeType}
        </p>
      </div>
      <Button
        variant={confirmingDelete ? "danger" : "ghost"}
        size="sm"
        loading={deleting}
        onClick={() => onDelete(doc.id)}
        aria-label={confirmingDelete ? "Confirm delete" : "Delete document"}
      >
        {confirmingDelete ? (
          "Confirm"
        ) : (
          <Trash2 size={14} aria-hidden="true" />
        )}
      </Button>
    </li>
  );
}
