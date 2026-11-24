"use client";

import * as React from "react";
import type { StatusDistributionItem } from "@/lib/analytics";
import { cn } from "@/lib/utils";

interface StatusDistributionChartProps {
  data: StatusDistributionItem[];
  totalReports: number;
}

const STATUS_COLORS: Record<string, string> = {
  SUBMITTED: "#64748B",
  VERIFIED: "#0284C7",
  IN_PROGRESS: "#D97706",
  RESOLVED: "#1B614B",
  REJECTED: "#DC2626",
};

export function StatusDistributionChart({
  data,
  totalReports,
}: StatusDistributionChartProps) {
  const [activeStatus, setActiveStatus] = React.useState<string | null>(null);

  const enrichedData = React.useMemo(
    () =>
      data.map((d) => {
        const pct = totalReports > 0 ? (d.count / totalReports) * 100 : 0;
        return {
          ...d,
          pct,
          fillColor: STATUS_COLORS[d.status] ?? d.fill,
        };
      }),
    [data, totalReports]
  );

  const nonZeroSegments = enrichedData.filter((d) => d.count > 0);
  const focused = activeStatus
    ? enrichedData.find((d) => d.status === activeStatus) ?? null
    : null;

  return (
    <div className="space-y-5">
      {/* All-Ages Clear Numeric Summary */}
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <p className="font-display text-4xl font-bold tabular-nums tracking-tight text-[#18201D]">
            {focused ? focused.count : totalReports}
          </p>
          <p className="mt-1 text-sm font-medium text-[#4A5550]">
            {focused ? focused.label : "Total laporan tercatat"}
          </p>
        </div>

        {focused && (
          <p className="inline-flex items-center gap-2 text-sm font-semibold tabular-nums text-[#18201D]">
            <span
              aria-hidden="true"
              className="inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full"
              style={{ backgroundColor: focused.fillColor }}
            />
            <span>{focused.pct.toFixed(1)}%</span>
          </p>
        )}
      </div>

      {/* Interactive Segmented Proportion Bar */}
      <div
        role="img"
        aria-label="Proporsi status laporan"
        className="flex h-3.5 w-full gap-1 overflow-hidden rounded-full bg-[#EEF2EF]"
      >
        {nonZeroSegments.map((seg) => {
          const isDimmed =
            activeStatus !== null && activeStatus !== seg.status;
          return (
            <button
              key={seg.status}
              type="button"
              aria-label={`${seg.label}: ${seg.count} laporan (${seg.pct.toFixed(1)}%)`}
              onMouseEnter={() => setActiveStatus(seg.status)}
              onMouseLeave={() => setActiveStatus(null)}
              onFocus={() => setActiveStatus(seg.status)}
              onBlur={() => setActiveStatus(null)}
              style={{
                width: `${seg.pct}%`,
                backgroundColor: seg.fillColor,
                opacity: isDimmed ? 0.35 : 1,
              }}
              className="h-full min-w-[6px] first:rounded-l-full last:rounded-r-full transition-opacity duration-150 focus:outline-none"
            />
          );
        })}
      </div>

      {/* Clean All-Ages Readable Status List (DM Sans tabular-nums, 14px) */}
      <div className="divide-y divide-[#EEF2EF] border-t border-[#DCE4DF]">
        {enrichedData.map((item) => {
          const isHighlighted = activeStatus === item.status;
          return (
            <div
              key={item.status}
              onMouseEnter={() => setActiveStatus(item.status)}
              onMouseLeave={() => setActiveStatus(null)}
              className={cn(
                "flex items-center justify-between gap-3 py-3 text-sm transition-colors",
                isHighlighted && "bg-[#F8FAF8]"
              )}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full"
                  style={{ backgroundColor: item.fillColor }}
                />
                <span className="truncate font-medium text-[#18201D]">
                  {item.label}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-4 tabular-nums">
                <span className="font-semibold text-[#18201D]">
                  {item.count}
                </span>
                <span className="w-12 text-right text-sm text-[#4A5550]">
                  {item.pct.toFixed(1)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
