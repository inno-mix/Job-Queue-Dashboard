import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Bot } from "lucide-react";
import { useCreateJob, useJobList } from "@/hooks/useJobs";
import { useStream } from "@/hooks/useStream";
import { StreamingOutput } from "@/components/features/StreamingOutput";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import type { Job } from "@/types/api.types";

const AI_JOB_TYPES = [
  { value: "rag-query", label: "RAG Query", description: "Answer a question using document context" },
  { value: "summarize-document", label: "Summarize Document", description: "Summarize an uploaded document" },
  { value: "agent-task", label: "Agent Task", description: "Multi-step task with tool use" },
  { value: "extract-entities", label: "Extract Entities", description: "Pull structured data from a document" },
  { value: "classify-document", label: "Classify Document", description: "Categorize into predefined labels" },
];

const schema = z.object({
  type: z.string().min(1, "Select a job type"),
  question: z.string().optional(),
  documentId: z.string().optional(),
  task: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function AiJobsPage() {
  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { type: "rag-query" },
  });
  const createJob = useCreateJob();
  const [streamJobId, setStreamJobId] = useState<string | null>(null);
  const { data: jobsData } = useJobList();

  const selectedType = watch("type");

  const aiJobs = jobsData?.jobs.filter((j) =>
    AI_JOB_TYPES.some((t) => t.value === j.type),
  ) ?? [];

  function onSubmit(values: FormValues) {
    const payload: Record<string, unknown> = {};
    if (values.question) payload["question"] = values.question;
    if (values.documentId) payload["documentId"] = values.documentId;
    if (values.task) payload["task"] = values.task;

    createJob.mutate(
      { type: values.type, payload },
      {
        onSuccess: (job) => {
          setStreamJobId(job.id);
          reset({ type: values.type });
        },
      },
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
          AI Jobs
        </h1>
        <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
          Submit and monitor AI-powered document processing jobs
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Submit form */}
        <Card>
          <CardHeader>
            <CardTitle>Submit AI job</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Job type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Job type
                </label>
                <select
                  {...register("type")}
                  className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]"
                >
                  {AI_JOB_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
                {errors.type && (
                  <p className="mt-1 text-xs text-red-500">{errors.type.message}</p>
                )}
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  {AI_JOB_TYPES.find((t) => t.value === selectedType)?.description}
                </p>
              </div>

              {/* Question (rag-query, agent-task) */}
              {(selectedType === "rag-query" || selectedType === "agent-task") && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    {selectedType === "agent-task" ? "Task description" : "Question"}
                  </label>
                  <textarea
                    {...register(selectedType === "agent-task" ? "task" : "question")}
                    rows={3}
                    placeholder={
                      selectedType === "agent-task"
                        ? "Describe the task for the agent…"
                        : "What would you like to know?"
                    }
                    className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)] resize-none"
                  />
                </div>
              )}

              {/* Document ID */}
              {(selectedType === "rag-query" ||
                selectedType === "summarize-document" ||
                selectedType === "extract-entities" ||
                selectedType === "classify-document") && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Document ID
                  </label>
                  <input
                    {...register("documentId")}
                    type="text"
                    placeholder="doc_…"
                    className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]"
                  />
                </div>
              )}

              <Button
                type="submit"
                loading={createJob.isPending}
                className="w-full"
              >
                Submit job
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Streaming output */}
        <Card>
          <CardHeader>
            <CardTitle>
              {streamJobId
                ? `Streaming — ${streamJobId.slice(0, 8)}…`
                : "Output stream"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <StreamOutput jobId={streamJobId} onClear={() => setStreamJobId(null)} />
          </CardContent>
        </Card>
      </div>

      {/* Recent AI jobs */}
      {aiJobs.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent AI jobs</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ul className="divide-y divide-gray-200 dark:divide-gray-700">
              {aiJobs.slice(0, 10).map((job) => (
                <AiJobRow
                  key={job.id}
                  job={job}
                  onStream={() => setStreamJobId(job.id)}
                />
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function StreamOutput({
  jobId,
  onClear,
}: {
  jobId: string | null;
  onClear: () => void;
}) {
  const stream = useStream(jobId);

  if (!jobId) {
    return (
      <div className="flex flex-col items-center justify-center h-48 text-sm text-gray-400 dark:text-gray-500">
        <Bot size={32} className="mb-2 opacity-40" aria-hidden="true" />
        Submit a job to see streaming output
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <StreamingOutput
        tokens={stream.tokens}
        done={stream.done}
        error={stream.error}
      />
      {(stream.done || stream.error) && (
        <Button variant="ghost" size="sm" onClick={onClear}>
          Clear
        </Button>
      )}
    </div>
  );
}

function AiJobRow({
  job,
  onStream,
}: {
  job: Job;
  onStream: () => void;
}) {
  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
          {job.type}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {job.id.slice(0, 8)}…
        </p>
      </div>
      <Badge variant={job.status} />
      {job.status === "running" && (
        <Button variant="ghost" size="sm" onClick={onStream}>
          Stream
        </Button>
      )}
    </li>
  );
}
