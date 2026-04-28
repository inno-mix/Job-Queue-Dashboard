import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateJob } from "@/hooks/useJobs";
import { useUiStore } from "@/store/ui.store";
import Button from "@/components/ui/Button";

const formSchema = z.object({
  type: z
    .string()
    .min(1, "Required")
    .max(100, "Max 100 characters"),
  payload: z
    .string()
    .min(1, "Required")
    .refine((v) => {
      try {
        JSON.parse(v);
        return true;
      } catch {
        return false;
      }
    }, "Must be valid JSON"),
  priority: z.enum(["low", "normal", "high", "critical"]),
  maxRetries: z.number().int().min(0, "Min 0").max(10, "Max 10"),
  runAt: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

const DEFAULT_VALUES: FormValues = {
  type: "",
  payload: "{}",
  priority: "normal",
  maxRetries: 3,
  runAt: "",
};

interface JobSubmitFormProps {
  onSuccess?: () => void;
}

export default function JobSubmitForm({ onSuccess }: JobSubmitFormProps) {
  const { mutate: createJob, isPending } = useCreateJob();
  const addToast = useUiStore((s) => s.addToast);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const onSubmit = (values: FormValues) => {
    createJob(
      {
        type: values.type,
        payload: JSON.parse(values.payload) as Record<string, unknown>,
        priority: values.priority,
        maxRetries: values.maxRetries,
        ...(values.runAt ? { runAt: values.runAt } : {}),
      },
      {
        onSuccess: () => {
          reset();
          addToast({ variant: "success", title: "Job submitted" });
          onSuccess?.();
        },
        onError: () => {
          addToast({ variant: "error", title: "Failed to submit job" });
        },
      },
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <Field label="Job type" error={errors.type?.message}>
        <input
          {...register("type")}
          placeholder="e.g. send-email"
          className={inputClass(!!errors.type)}
        />
      </Field>

      <Field label="Payload (JSON)" error={errors.payload?.message}>
        <textarea
          {...register("payload")}
          rows={4}
          placeholder="{}"
          spellCheck={false}
          className={inputClass(!!errors.payload, "font-mono text-xs resize-y")}
        />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Priority" error={errors.priority?.message}>
          <select {...register("priority")} className={inputClass(!!errors.priority)}>
            <option value="low">Low</option>
            <option value="normal">Normal</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </Field>

        <Field label="Max retries" error={errors.maxRetries?.message}>
          <input
            {...register("maxRetries", { valueAsNumber: true })}
            type="number"
            min={0}
            max={10}
            className={inputClass(!!errors.maxRetries)}
          />
        </Field>
      </div>

      <Field
        label="Run at (optional)"
        error={errors.runAt?.message}
        hint="Leave blank to run immediately"
      >
        <input
          {...register("runAt")}
          type="datetime-local"
          className={inputClass(!!errors.runAt)}
        />
      </Field>

      <div className="flex justify-end gap-2 pt-2">
        <Button
          type="button"
          variant="secondary"
          onClick={() => reset()}
          disabled={isPending}
        >
          Reset
        </Button>
        <Button type="submit" loading={isPending}>
          Submit job
        </Button>
      </div>
    </form>
  );
}

interface FieldProps {
  label: string;
  error: string | undefined;
  hint?: string;
  children: React.ReactNode;
}

function Field({ label, error, hint, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
      </label>
      {children}
      {hint && !error && (
        <p className="text-xs text-gray-500 dark:text-gray-400">{hint}</p>
      )}
      {error && (
        <p role="alert" className="text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

function inputClass(hasError: boolean, extra = "") {
  return [
    "w-full rounded-md border px-3 py-2 text-sm bg-white dark:bg-gray-800",
    "text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500",
    "focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)] focus:border-transparent",
    "disabled:opacity-50 transition-colors",
    hasError
      ? "border-red-400 dark:border-red-600"
      : "border-gray-300 dark:border-gray-600",
    extra,
  ]
    .filter(Boolean)
    .join(" ");
}
