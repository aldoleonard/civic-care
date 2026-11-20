"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import type { DistrictBreakdownItem } from "@/lib/analytics";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

interface DistrictBreakdownChartProps {
  data: DistrictBreakdownItem[];
}

const districtChartConfig = {
  infrastructure: {
    label: "Infrastruktur Publik",
    color: "#334155",
  },
  healthSanitation: {
    label: "Kesehatan & Sanitasi",
    color: "#0f766e",
  },
} satisfies ChartConfig;

export function DistrictBreakdownChart({ data }: DistrictBreakdownChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-[280px] items-center justify-center rounded-md border border-dashed border-zinc-200 bg-zinc-50/70 text-xs text-zinc-500">
        Belum ada data kecamatan untuk ditampilkan.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-end gap-4 text-xs text-zinc-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-slate-700" />
          Infrastruktur Publik
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-teal-700" />
          Kesehatan &amp; Sanitasi
        </span>
      </div>

      <ChartContainer
        config={districtChartConfig}
        className="h-[280px] w-full"
      >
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
            dataKey="districtName"
            tick={{ fill: "#52525b", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(value: string) => value.replace(/^Kecamatan\s+/i, "")}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fill: "#71717a", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <ChartTooltip
            cursor={{ fill: "#f4f4f5" }}
            content={<ChartTooltipContent />}
          />
          <Bar
            dataKey="infrastructure"
            fill="var(--color-infrastructure)"
            radius={[4, 4, 0, 0]}
            barSize={20}
          />
          <Bar
            dataKey="healthSanitation"
            fill="var(--color-healthSanitation)"
            radius={[4, 4, 0, 0]}
            barSize={20}
          />
        </BarChart>
      </ChartContainer>
    </div>
  );
}
