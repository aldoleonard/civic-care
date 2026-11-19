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
import type { CategoryBreakdownItem } from "@/lib/analytics";

interface CategoryBreakdownChartProps {
  data: CategoryBreakdownItem[];
}

interface CustomTooltipPayloadItem {
  name?: string;
  value?: number;
  color?: string;
  payload?: CategoryBreakdownItem;
}

function CustomCategoryTooltip({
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
      <p className="mb-1.5 font-sans font-semibold text-zinc-950">
        {item.categoryName}
      </p>
      <div className="space-y-1 font-mono tabular-nums">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-zinc-600">
            <span className="h-2 w-2 rounded-full bg-blue-600" />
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
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-zinc-600">
            <span className="h-2 w-2 rounded-full bg-amber-600" />
            Aktif
          </span>
          <span className="font-semibold text-amber-700">{item.active}</span>
        </div>
      </div>
    </div>
  );
}

export function CategoryBreakdownChart({ data }: CategoryBreakdownChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center rounded-md border border-dashed border-zinc-200 bg-zinc-50/60 text-xs text-zinc-500">
        Belum ada data kategori untuk ditampilkan.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-end gap-4 text-xs text-zinc-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-blue-600" />
          Total Laporan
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
            layout="vertical"
            margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
            barGap={4}
          >
            <CartesianGrid
              stroke="#e4e4e7"
              strokeDasharray="3 3"
              horizontal={false}
            />
            <XAxis
              type="number"
              allowDecimals={false}
              tick={{ fill: "#71717a", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="categoryName"
              width={145}
              tick={{ fill: "#52525b", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(value: string) =>
                value.length > 20 ? `${value.slice(0, 19)}…` : value
              }
            />
            <Tooltip
              cursor={{ fill: "#f4f4f5" }}
              content={<CustomCategoryTooltip />}
            />
            <Bar
              dataKey="total"
              name="Total"
              fill="#2563eb"
              radius={[0, 4, 4, 0]}
              barSize={12}
            />
            <Bar
              dataKey="resolved"
              name="Selesai"
              fill="#059669"
              radius={[0, 4, 4, 0]}
              barSize={12}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
