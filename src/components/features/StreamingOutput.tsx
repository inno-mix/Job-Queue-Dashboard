import { useEffect, useRef } from "react";
import { cn } from "@/utils/cn";

interface StreamingOutputProps {
  tokens: string[];
  done: boolean;
  error: string | null;
  className?: string | undefined;
}

export function StreamingOutput({ tokens, done, error, className }: StreamingOutputProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [tokens.length]);

  const text = tokens.join("");

  if (error) {
    return (
      <div
        className={cn(
          "rounded-md bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800",
          "p-4 text-sm text-red-700 dark:text-red-400",
          className,
        )}
      >
        {error}
      </div>
    );
  }

  if (tokens.length === 0 && !done) {
    return (
      <div
        className={cn(
          "rounded-md bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700",
          "p-4 text-sm text-gray-400 dark:text-gray-500 animate-pulse",
          className,
        )}
      >
        Waiting for stream…
      </div>
    );
  }

  return (
    <div
      className={cn(
        "rounded-md bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700",
        "p-4 text-sm text-gray-800 dark:text-gray-200 font-mono whitespace-pre-wrap",
        "max-h-96 overflow-y-auto",
        className,
      )}
    >
      {text}
      {!done && (
        <span className="inline-block w-0.5 h-4 bg-gray-700 dark:bg-gray-300 ml-0.5 animate-[blink_1s_step-end_infinite]" />
      )}
      <div ref={bottomRef} />
    </div>
  );
}
