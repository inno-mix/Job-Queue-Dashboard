import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { useAiMetrics, useAiMetricsDaily } from "@/hooks/useAiMetrics";
import { useDarkMode } from "@/hooks/useDarkMode";
import { EvalScoreBadge } from "@/components/ui/EvalScoreBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

export default function AiOpsPage() {
  const { data: metrics, isLoading, isError } = useAiMetrics();
  const { data: daily } = useAiMetricsDaily();
  const isDark = useDarkMode();
  const gridColor = isDark ? "#374151" : "#e5e7eb";
  const tickColor = isDark ? "#9ca3af" : "#6b7280";

  if (isError) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
          AI Ops
        </h1>
        <div className="rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-4 text-sm text-red-700 dark:text-red-400">
          Failed to load AI metrics. The backend Phase 3 endpoints may not be available yet.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
          AI Ops
        </h1>
        <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
          Token usage, cost tracking, and output quality scores
        </p>
      </div>

      {/* Summary stats */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-20 rounded-lg bg-gray-100 dark:bg-gray-800 animate-pulse"
            />
          ))}
        </div>
      ) : metrics ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <StatCard label="Total AI jobs" value={metrics.totalJobs.toLocaleString()} />
          <StatCard
            label="Total tokens"
            value={metrics.totalTokens.toLocaleString()}
          />
          <StatCard
            label="Total cost"
            value={`$${metrics.totalCostUsd.toFixed(4)}`}
            highlight
          />
          <StatCard
            label="Avg cost / job"
            value={
              metrics.totalJobs > 0
                ? `$${(metrics.totalCostUsd / metrics.totalJobs).toFixed(4)}`
                : "—"
            }
          />
          <StatCard
            label="Avg tokens / job"
            value={
              metrics.totalJobs > 0
                ? Math.round(metrics.totalTokens / metrics.totalJobs).toLocaleString()
                : "—"
            }
          />
        </div>
      ) : null}

      {metrics && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Eval scores */}
          <Card>
            <CardHeader>
              <CardTitle>Average eval scores</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <EvalScoreBadge
                label="Faithfulness"
                score={metrics.avgFaithfulness}
              />
              <EvalScoreBadge
                label="Relevance"
                score={metrics.avgRelevance}
              />
              <EvalScoreBadge
                label="Completeness"
                score={metrics.avgCompleteness}
              />
              <p className="w-full text-xs text-gray-400 dark:text-gray-500 mt-1">
                Scores are computed per AI job output (0 = poor, 1 = excellent)
              </p>
            </CardContent>
          </Card>

          {/* Provider breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>Provider breakdown</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {metrics.byProvider.length === 0 ? (
                <p className="px-4 py-6 text-sm text-gray-400 dark:text-gray-500">
                  No provider data yet.
                </p>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left px-4 py-2 text-xs font-medium text-gray-500 dark:text-gray-400">
                        Provider / Model
                      </th>
                      <th className="text-right px-4 py-2 text-xs font-medium text-gray-500 dark:text-gray-400">
                        Jobs
                      </th>
                      <th className="text-right px-4 py-2 text-xs font-medium text-gray-500 dark:text-gray-400">
                        Tokens
                      </th>
                      <th className="text-right px-4 py-2 text-xs font-medium text-gray-500 dark:text-gray-400">
                        Cost
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {metrics.byProvider.map((row) => (
                      <tr key={`${row.provider}-${row.model}`}>
                        <td className="px-4 py-2 text-gray-900 dark:text-gray-100">
                          <span className="font-medium">{row.provider}</span>
                          <span className="ml-1 text-xs text-gray-400">
                            {row.model}
                          </span>
                        </td>
                        <td className="px-4 py-2 text-right text-gray-700 dark:text-gray-300">
                          {row.jobCount.toLocaleString()}
                        </td>
                        <td className="px-4 py-2 text-right text-gray-700 dark:text-gray-300">
                          {row.totalTokens.toLocaleString()}
                        </td>
                        <td className="px-4 py-2 text-right font-medium text-[var(--color-brand-dark)] dark:text-[var(--color-brand)]">
                          ${row.totalCostUsd.toFixed(4)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>

          {/* Daily cost chart */}
          {daily && daily.length > 0 && (
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Daily cost (USD)</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={daily}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 11, fill: tickColor }}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: tickColor }}
                      tickFormatter={(v: number) => `$${v.toFixed(3)}`}
                    />
                    <Tooltip
                      formatter={(v) => [`$${(v as number).toFixed(4)}`, "Cost"]}
                    />
                    <Bar dataKey="totalCostUsd" fill="#7f77dd" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-3">
      <dt className="text-xs text-gray-500 dark:text-gray-400">{label}</dt>
      <dd
        className={[
          "mt-1 text-xl font-semibold",
          highlight
            ? "text-[var(--color-brand-dark)] dark:text-[var(--color-brand)]"
            : "text-gray-900 dark:text-gray-100",
        ].join(" ")}
      >
        {value}
      </dd>
    </div>
  );
}
