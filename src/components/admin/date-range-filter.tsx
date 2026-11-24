"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import type { AnalyticsDateRange } from "@/lib/analytics";
import { cn } from "@/lib/utils";

const RANGE_OPTIONS: Array<{ key: AnalyticsDateRange; label: string }> = [
  { key: "7d", label: "7 Hari" },
  { key: "30d", label: "30 Hari" },
  { key: "90d", label: "90 Hari" },
  { key: "all", label: "Semua" },
];

export interface DashboardDateRangeFilterProps {
  activeRange: AnalyticsDateRange;
}

export function DashboardDateRangeFilter({
  activeRange,
}: DashboardDateRangeFilterProps) {
  const router = useRouter();
  const pathname = usePathname();

  const handleSelect = (nextRange: AnalyticsDateRange) => {
    if (nextRange === activeRange) return;
    if (nextRange === "all") {
      router.push(pathname);
    } else {
      router.push(`${pathname}?range=${nextRange}`);
    }
  };

  return (
    <div
      role="tablist"
      aria-label="Filter Rentang Waktu Surveilans"
      className="civic-scrollbar-none flex w-full items-center gap-1 overflow-x-auto rounded-full border border-[#DCE4DF] bg-[#F4F7F5] p-1 sm:w-fit sm:max-w-full"
    >
      {RANGE_OPTIONS.map((opt) => {
        const isSelected = activeRange === opt.key;
        return (
          <button
            key={opt.key}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => handleSelect(opt.key)}
            className={cn(
              "inline-flex h-9 flex-1 shrink-0 items-center justify-center rounded-full px-2.5 text-sm leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B] sm:flex-none sm:px-3.5",
              isSelected
                ? "bg-white font-semibold text-[#14362B] shadow-[0_1px_3px_rgba(14,38,30,0.10)]"
                : "font-medium text-[#4A5550] hover:text-[#18201D]"
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
