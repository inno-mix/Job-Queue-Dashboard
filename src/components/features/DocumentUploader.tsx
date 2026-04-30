import { useCallback, useRef, useState } from "react";
import { Upload } from "lucide-react";
import { cn } from "@/utils/cn";

const ACCEPTED = ".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain";

interface DocumentUploaderProps {
  onUpload: (file: File, onProgress: (pct: number) => void) => void;
  uploading: boolean;
  className?: string | undefined;
}

export function DocumentUploader({ onUpload, uploading, className }: DocumentUploaderProps) {
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File) => {
      setProgress(0);
      onUpload(file, (pct) => setProgress(pct));
    },
    [onUpload],
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const onFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
      e.target.value = "";
    },
    [handleFile],
  );

  return (
    <div className={cn("space-y-3", className)}>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        disabled={uploading}
        className={cn(
          "w-full rounded-lg border-2 border-dashed px-6 py-10",
          "flex flex-col items-center gap-2 cursor-pointer transition-colors",
          dragging
            ? "border-[var(--color-brand)] bg-[var(--color-brand-light)] dark:bg-gray-800"
            : "border-gray-300 dark:border-gray-700 hover:border-[var(--color-brand)] hover:bg-gray-50 dark:hover:bg-gray-800/50",
          uploading && "opacity-50 cursor-not-allowed",
        )}
      >
        <Upload
          size={28}
          className="text-gray-400 dark:text-gray-500"
          aria-hidden="true"
        />
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {uploading ? "Uploading…" : "Drop a file or click to browse"}
        </span>
        <span className="text-xs text-gray-400 dark:text-gray-500">
          PDF, DOCX, TXT
        </span>
      </button>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED}
        onChange={onFileChange}
        className="sr-only"
        aria-label="Upload document"
      />

      {progress !== null && uploading && (
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
            <span>Uploading</span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-gray-200 dark:bg-gray-700">
            <div
              className="h-1.5 rounded-full bg-[var(--color-brand)] transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
