"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import type { DistrictBreakdownItem } from "@/lib/analytics";

interface DistrictBreakdownChartProps {
  data: DistrictBreakdownItem[];
}

interface CustomTooltipPayloadItem {
  payload?: DistrictBreakdownItem;
}

function CustomDistrictTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: CustomTooltipPayloadItem[];
}) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item) return null;

  return (
    <div className="rounded-md border border-zinc-200 bg-white px-3 py-2 text-xs shadow-sm">
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <span className="font-sans font-semibold text-zinc-950">
          {item.districtName}
        </span>
        <span className="font-mono text-[11px] text-zinc-400">{item.code}</span>
      </div>
      <div className="space-y-1 font-mono tabular-nums">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-zinc-600">
            <span className="h-2 w-2 rounded-full bg-zinc-900" />
            Total Laporan
          </span>
          <span className="font-semibold text-zinc-950">{item.total}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-zinc-600">
            <span className="h-2 w-2 rounded-full bg-emerald-600" />
            Selesai
          </span>
          <span className="font-semibold text-emerald-700">{item.resolved}</span>
        </div>
      </div>
    </div>
  );
}

export function DistrictBreakdownChart({ data }: DistrictBreakdownChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center rounded-md border border-dashed border-zinc-200 bg-zinc-50/60 text-xs text-zinc-500">
        Belum ada data wilayah untuk ditampilkan.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-end gap-4 text-xs text-zinc-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-zinc-900" />
          Volume Laporan
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-emerald-600" />
          Selesai (RESOLVED)
        </span>
      </div>

      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 12, left: -12, bottom: 4 }}
            barGap={4}
          >
            <CartesianGrid
              stroke="#e4e4e7"
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              dataKey="code"
              tick={{ fill: "#52525b", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: "#71717a", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: "#f4f4f5" }}
              content={<CustomDistrictTooltip />}
            />
            <Bar
              dataKey="total"
              name="Total"
              fill="#18181b"
              radius={[4, 4, 0, 0]}
              barSize={20}
            />
            <Bar
              dataKey="resolved"
              name="Selesai"
              fill="#059669"
              radius={[4, 4, 0, 0]}
              barSize={20}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
