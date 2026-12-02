"use client";

import * as React from "react";
import type { CategoryBreakdownItem } from "@/lib/analytics";
import { cn } from "@/lib/utils";

interface CategoryBreakdownChartProps {
  data: CategoryBreakdownItem[];
}

export function CategoryBreakdownChart({ data }: CategoryBreakdownChartProps) {
  const [hoveredIdx, setHoveredIdx] = React.useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className="squircle-md flex h-[240px] items-center justify-center border border-dashed border-[#DCE4DF] bg-[#F8FAF8] text-sm text-[#4A5550]">
        Belum ada data kategori untuk ditampilkan.
      </div>
    );
  }

  const maxTotal = Math.max(...data.map((d) => d.total), 1);

  return (
    <div className="space-y-5">
      {/* Legend (14px Readable for All Ages) */}
      <div className="flex flex-wrap items-center gap-6 text-sm font-medium text-[#4A5550]">
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full bg-[#C7D9D0]" />
          Total Masuk
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full bg-[#1B614B]" />
          Selesai Ditangani
        </span>
      </div>

      {/* Full-Name Dual-Layer Comparison Rows (DM Sans tabular-nums) */}
      <div className="space-y-4">
        {data.map((row, idx) => {
          const totalWidthPct = (row.total / maxTotal) * 100;
          const resolvedWidthPct = (row.resolved / maxTotal) * 100;
          const completionPct =
            row.total > 0 ? Math.round((row.resolved / row.total) * 100) : 0;
          const isHovered = hoveredIdx === idx;

          return (
            <div
              key={row.categoryName}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className={cn(
                "relative -mx-2.5 rounded-xl px-2.5 py-2 transition-colors",
                isHovered && "bg-[#F8FAF8]"
              )}
            >
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-sm font-semibold text-[#18201D]">
                  {row.categoryName}
                </span>
                <span className="shrink-0 text-sm tabular-nums text-[#4A5550]">
                  <strong className="font-semibold text-[#1B614B]">
                    {row.resolved}
                  </strong>{" "}
                  / {row.total} selesai
                </span>
              </div>

              <div className="relative mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#EEF2EF]">
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-[#C7D9D0]"
                  style={{ width: `${Math.max(totalWidthPct, 2)}%` }}
                />
                {row.resolved > 0 && (
                  <div
                    className="absolute inset-y-0 left-0 rounded-full bg-[#1B614B]"
                    style={{ width: `${Math.max(resolvedWidthPct, 2)}%` }}
                  />
                )}
              </div>

              {/* Pure White Elevated Tooltip on Hover */}
              {isHovered && (
                <div className="squircle-sm pointer-events-none absolute -top-2 right-0 z-20 inline-flex -translate-y-full items-center gap-2 border border-[#DCE4DF] bg-white px-3.5 py-2 text-sm text-[#18201D] shadow-[0_10px_28px_rgba(14,38,30,0.12)]">
                  <span className="font-semibold tabular-nums text-[#1B614B]">
                    {completionPct}% selesai
                  </span>
                  <span aria-hidden="true" className="text-[#9AA8A1]">
                    ·
                  </span>
                  <span className="tabular-nums text-[#4A5550]">
                    {row.total - row.resolved} masih aktif
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
