import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
  PieChart,
  Pie,
} from "recharts";
import { useMetrics } from "@/hooks/useMetrics";
import { useMetricsHistory } from "@/hooks/useMetricsHistory";
import { useDarkMode } from "@/hooks/useDarkMode";
import { formatDuration } from "@/utils/formatters";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";

const STATUS_COLORS: Record<string, string> = {
  pending: "#f59e0b",
  running: "#3b82f6",
  completed: "#10b981",
  failed: "#ef4444",
  cancelled: "#6b7280",
};

const WORKER_COLORS = ["#3b82f6", "#10b981", "#6b7280"];

export default function AnalyticsPage() {
  const { data, isLoading } = useMetrics();
  const history = useMetricsHistory();
  const isDark = useDarkMode();
  const gridColor = isDark ? "#374151" : "#e5e7eb";
  const tickColor = isDark ? "#9ca3af" : "#6b7280";

  if (isLoading && !data) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
            Analytics
          </h1>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-64 rounded-lg bg-gray-100 dark:bg-gray-800 animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  const statusData = data
    ? [
        { name: "Pending", value: data.counts.pending, key: "pending" },
        { name: "Running", value: data.counts.running, key: "running" },
        { name: "Completed", value: data.counts.completed, key: "completed" },
        { name: "Failed", value: data.counts.failed, key: "failed" },
        { name: "Cancelled", value: data.counts.cancelled, key: "cancelled" },
      ]
    : [];

  const workerData = data
    ? [
        { name: "Busy", value: data.workers.busy },
        { name: "Idle", value: data.workers.idle },
      ]
    : [];

  const topTypes = data?.topJobTypes.slice(0, 8) ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
          Analytics
        </h1>
        <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
          {data
            ? `${data.counts.total} total jobs · ${data.successRate.toFixed(1)}% success · avg ${formatDuration(data.avgDurationMs)}`
            : "Loading…"}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Success rate over time */}
        <Card>
          <CardHeader>
            <CardTitle>Success rate (%)</CardTitle>
          </CardHeader>
          <CardContent>
            {history.length < 2 ? (
              <Empty />
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={history}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={gridColor}
                  />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: tickColor }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: tickColor }} unit="%" />
                  <Tooltip formatter={(v) => [`${v ?? 0}%`, "Success rate"]} />
                  <Line
                    type="monotone"
                    dataKey="successRate"
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Throughput over time */}
        <Card>
          <CardHeader>
            <CardTitle>Throughput (jobs / last hour)</CardTitle>
          </CardHeader>
          <CardContent>
            {history.length < 2 ? (
              <Empty />
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={history}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={gridColor}
                  />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: tickColor }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: tickColor }} />
                  <Tooltip formatter={(v) => [v ?? 0, "Jobs/hr"]} />
                  <Line
                    type="monotone"
                    dataKey="throughput"
                    stroke="#7f77dd"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Job status distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Job status distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={statusData} layout="vertical">
                <CartesianGrid
                  strokeDasharray="3 3"
                  className="stroke-gray-200 dark:stroke-gray-700"
                />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: tickColor }}
                  allowDecimals={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={{ fontSize: 11, fill: tickColor }}
                  width={70}
                />
                <Tooltip />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {statusData.map((entry) => (
                    <Cell
                      key={entry.key}
                      fill={STATUS_COLORS[entry.key] ?? "#6b7280"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top job types */}
        {topTypes.length > 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>Top job types</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={topTypes} layout="vertical">
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={gridColor}
                  />
                  <XAxis
                    type="number"
                    tick={{ fontSize: 11, fill: tickColor }}
                    allowDecimals={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="type"
                    tick={{ fontSize: 11, fill: tickColor }}
                    width={110}
                  />
                  <Tooltip />
                  <Bar dataKey="count" fill="#7f77dd" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        ) : (
          /* Worker distribution */
          <Card>
            <CardHeader>
              <CardTitle>Worker distribution</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-center">
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={workerData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    dataKey="value"
                    label={({ name, value }) => `${name ?? ""}: ${value ?? 0}`}
                  >
                    {workerData.map((_, i) => (
                      <Cell key={i} fill={WORKER_COLORS[i] ?? "#6b7280"} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Queue depth over time */}
        {history.length >= 2 && (
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Queue depth over time</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={history}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={gridColor}
                  />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: tickColor }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: tickColor }} />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="pending"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="running"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="failed"
                    stroke="#ef4444"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

function Empty() {
  return (
    <div className="h-[220px] flex items-center justify-center text-sm text-gray-400 dark:text-gray-500">
      Accumulating data — check back after the next metrics update
    </div>
  );
}
