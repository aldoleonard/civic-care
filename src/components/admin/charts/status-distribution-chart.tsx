"use client";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";
import type { StatusDistributionItem } from "@/lib/analytics";

interface StatusDistributionChartProps {
  data: StatusDistributionItem[];
  totalReports: number;
}

interface CustomPiePayloadItem {
  payload?: StatusDistributionItem;
}

function CustomStatusTooltip({
  active,
  payload,
  totalReports,
}: {
  active?: boolean;
  payload?: CustomPiePayloadItem[];
  totalReports: number;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item) return null;

  const pct =
    totalReports > 0 ? ((item.count / totalReports) * 100).toFixed(1) : "0.0";

  return (
    <div className="rounded-md border border-zinc-200 bg-white px-3 py-2 text-xs shadow-sm">
      <div className="flex items-center gap-2">
        <span
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: item.fill }}
        />
        <span className="font-sans font-semibold text-zinc-950">
          {item.label}
        </span>
      </div>
      <p className="mt-1 font-mono tabular-nums text-zinc-700">
        {item.count} tiket ({pct}%)
      </p>
    </div>
  );
}

export function StatusDistributionChart({
  data,
  totalReports,
}: StatusDistributionChartProps) {
  const nonZeroData = data.filter((d) => d.count > 0);
  const chartData =
    nonZeroData.length > 0
      ? nonZeroData
      : [
          {
            status: "SUBMITTED" as const,
            label: "Belum Ada Data",
            count: 1,
            fill: "#e4e4e7",
          },
        ];

  return (
    <div className="flex flex-col justify-between gap-4">
      <div className="relative h-[220px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="count"
              nameKey="label"
              cx="50%"
              cy="50%"
              innerRadius={62}
              outerRadius={88}
              paddingAngle={nonZeroData.length > 1 ? 2 : 0}
              stroke="#ffffff"
              strokeWidth={2}
            >
              {chartData.map((entry) => (
                <Cell key={entry.status} fill={entry.fill} />
              ))}
            </Pie>
            {nonZeroData.length > 0 && (
              <Tooltip
                content={<CustomStatusTooltip totalReports={totalReports} />}
              />
            )}
          </PieChart>
        </ResponsiveContainer>

        {/* Center Monospace Total Counter */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-2xl font-semibold tabular-nums tracking-tight text-zinc-950">
            {totalReports}
          </span>
          <span className="text-[11px] font-medium text-zinc-500">
            Total Tiket
          </span>
        </div>
      </div>

      {/* Structured Inline Legend */}
      <div className="divide-y divide-zinc-200/70 rounded-md border border-zinc-200/80 bg-zinc-50/70 px-3">
        {data.map((item) => {
          const pct =
            totalReports > 0
              ? ((item.count / totalReports) * 100).toFixed(1)
              : "0.0";
          return (
            <div
              key={item.status}
              className="flex items-center justify-between py-2 text-xs"
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: item.fill }}
                />
                <span className="font-medium text-zinc-700">{item.label}</span>
              </div>
              <div className="flex items-center gap-2 font-mono tabular-nums">
                <span className="font-semibold text-zinc-950">
                  {item.count}
                </span>
                <span className="w-11 text-right text-[11px] text-zinc-400">
                  {pct}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
