"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import type { CategoryBreakdownItem } from "@/lib/analytics";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

interface CategoryBreakdownChartProps {
  data: CategoryBreakdownItem[];
}

const categoryChartConfig = {
  total: {
    label: "Total Kasus",
    color: "#0f766e",
  },
  resolved: {
    label: "Selesai",
    color: "#059669",
  },
} satisfies ChartConfig;

export function CategoryBreakdownChart({ data }: CategoryBreakdownChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-[280px] items-center justify-center rounded-md border border-dashed border-zinc-200 bg-zinc-50/70 text-xs text-zinc-500">
        Belum ada data kategori penyakit untuk ditampilkan.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-end gap-4 text-xs text-zinc-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-teal-700" />
          Total Kasus
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-emerald-600" />
          Selesai (RESOLVED)
        </span>
      </div>

      <ChartContainer
        config={categoryChartConfig}
        className="h-[280px] w-full"
      >
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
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
            width={136}
            tick={{ fill: "#52525b", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(value: string) =>
              value.length > 19 ? `${value.slice(0, 18)}…` : value
            }
          />
          <ChartTooltip
            cursor={{ fill: "#f4f4f5" }}
            content={<ChartTooltipContent />}
          />
          <Bar
            dataKey="total"
            fill="var(--color-total)"
            radius={[0, 4, 4, 0]}
            barSize={12}
          />
          <Bar
            dataKey="resolved"
            fill="var(--color-resolved)"
            radius={[0, 4, 4, 0]}
            barSize={12}
          />
        </BarChart>
      </ChartContainer>
    </div>
  );
}
