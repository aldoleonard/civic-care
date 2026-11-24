"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { DistrictBreakdownItem } from "@/lib/analytics";
import { cn } from "@/lib/utils";

interface DistrictBreakdownChartProps {
  data: DistrictBreakdownItem[];
}

const DISTRICTS_PER_PAGE = 5;

export function DistrictBreakdownChart({ data }: DistrictBreakdownChartProps) {
  const [hoveredIdx, setHoveredIdx] = React.useState<number | null>(null);
  const [page, setPage] = React.useState(0);

  const totalPages = Math.max(1, Math.ceil(data.length / DISTRICTS_PER_PAGE));
  const safePage = Math.min(page, totalPages - 1);

  React.useEffect(() => {
    setPage(0);
    setHoveredIdx(null);
  }, [data.length]);

  if (data.length === 0) {
    return (
      <div className="squircle-md flex min-h-[300px] items-center justify-center border border-dashed border-[#DCE4DF] bg-[#F8FAF8] text-sm text-[#4A5550]">
        Belum ada data kecamatan untuk ditampilkan.
      </div>
    );
  }

  const startIdx = safePage * DISTRICTS_PER_PAGE;
  const visibleData = data.slice(startIdx, startIdx + DISTRICTS_PER_PAGE);
  const rangeStart = startIdx + 1;
  const rangeEnd = Math.min(startIdx + visibleData.length, data.length);

  // Compute Y-axis ceiling across all districts so the scale stays consistent while paging
  const maxBarValue = Math.max(
    ...data.flatMap((d) => [d.infrastructure, d.healthSanitation]),
    1
  );
  const yCeiling = Math.max(4, Math.ceil(maxBarValue));
  const yTicks = Array.from({ length: yCeiling + 1 }, (_, i) => yCeiling - i);

  const topDistrict = data.reduce((best, curr) =>
    curr.total > best.total ? curr : best
  );

  const totalInfra = data.reduce((sum, d) => sum + d.infrastructure, 0);
  const totalHealth = data.reduce((sum, d) => sum + d.healthSanitation, 0);

  return (
    <div className="flex flex-1 flex-col justify-between gap-6">
      {/* Legend Row with Totals */}
      <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
        <div className="flex flex-wrap items-center gap-6 font-medium text-[#4A5550]">
          <span className="inline-flex items-center gap-2">
            <span className="inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full bg-[#C48329]" />
            <span>Infrastruktur Publik</span>
            <span className="font-semibold tabular-nums text-[#18201D]">
              ({totalInfra})
            </span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full bg-[#1B614B]" />
            <span>Kesehatan &amp; Sanitasi</span>
            <span className="font-semibold tabular-nums text-[#18201D]">
              ({totalHealth})
            </span>
          </span>
        </div>
      </div>

      {/* Bespoke Modern Column Chart (Fixed 5-District Window, Scales Safely to 40+ Districts) */}
      <div className="relative flex flex-1 flex-col justify-end pt-6">
        <div className="relative flex min-h-[260px] flex-1 gap-3 sm:min-h-[290px]">
          {/* Y-Axis Scale */}
          <div
            aria-hidden="true"
            className="flex w-6 shrink-0 flex-col justify-between pb-9 text-right text-sm tabular-nums text-[#6B7671]"
          >
            {yTicks.map((tick) => (
              <span key={tick} className="leading-none">
                {tick}
              </span>
            ))}
          </div>

          {/* Plot Canvas */}
          <div className="relative flex flex-1 flex-col">
            {/* Horizontal Guide Lines */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-9 top-0 flex flex-col justify-between"
            >
              {yTicks.map((tick) => (
                <div
                  key={tick}
                  className={cn(
                    "w-full border-t",
                    tick === 0 ? "border-[#CBD5CE]" : "border-[#EEF2EF]"
                  )}
                />
              ))}
            </div>

            {/* District Columns */}
            <div
              className="relative z-10 grid flex-1 items-end gap-2 sm:gap-4"
              style={{
                gridTemplateColumns: `repeat(${visibleData.length}, minmax(0, 1fr))`,
              }}
            >
              {visibleData.map((row, idx) => {
                const shortName = row.districtName.replace(/^Kecamatan\s+/i, "");
                const infraPct = (row.infrastructure / yCeiling) * 100;
                const healthPct = (row.healthSanitation / yCeiling) * 100;
                const isHovered = hoveredIdx === idx;
                const isDimmed = hoveredIdx !== null && !isHovered;

                return (
                  <div
                    key={row.districtName}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className={cn(
                      "group relative flex h-full flex-col justify-end transition-opacity duration-150",
                      isDimmed && "opacity-40"
                    )}
                  >
                    {/* Pure White Elevated Floating Tooltip on Hover (Viewport Edge Safe) */}
                    {isHovered && (
                      <div
                        className={cn(
                          "squircle-sm pointer-events-none absolute -top-2 z-30 w-max min-w-[180px] -translate-y-full border border-[#DCE4DF] bg-white px-4 py-3 text-[#18201D] shadow-[0_10px_28px_rgba(14,38,30,0.12)]",
                          idx === 0
                            ? "left-0"
                            : idx === visibleData.length - 1
                              ? "right-0"
                              : "left-1/2 -translate-x-1/2"
                        )}
                      >
                        <div className="flex items-center justify-between gap-4 border-b border-[#EEF2EF] pb-2">
                          <span className="text-sm font-bold text-[#18201D]">
                            {shortName}
                          </span>
                          <span className="text-sm font-semibold tabular-nums text-[#4A5550]">
                            {row.total} kasus
                          </span>
                        </div>
                        <div className="mt-2 space-y-1.5 text-sm tabular-nums">
                          <div className="flex items-center justify-between gap-4">
                            <span className="inline-flex items-center gap-2 text-[#4A5550]">
                              <span className="inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full bg-[#C48329]" />
                              Infrastruktur
                            </span>
                            <span className="font-semibold text-[#18201D]">
                              {row.infrastructure}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-4">
                            <span className="inline-flex items-center gap-2 text-[#4A5550]">
                              <span className="inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full bg-[#1B614B]" />
                              Kesehatan
                            </span>
                            <span className="font-semibold text-[#1B614B]">
                              {row.healthSanitation}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Paired Bar Tracks (Pixel-Aligned to Y-Axis Guide Lines) */}
                    <div className="mx-auto flex w-full max-w-[72px] flex-1 items-end justify-center gap-1 px-0.5 sm:gap-2 sm:px-1">
                      {/* Infrastruktur Bar */}
                      <div className="relative h-full flex-1 rounded-t-lg bg-[#F6F8F6]">
                        {row.infrastructure > 0 && (
                          <div
                            className="absolute inset-x-0 bottom-0 rounded-t-lg bg-[#C48329] transition-opacity duration-150"
                            style={{
                              height: `${infraPct}%`,
                              minHeight: "8px",
                            }}
                          >
                            <span className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 text-xs font-semibold tabular-nums text-[#8F5D17]">
                              {row.infrastructure}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Kesehatan Bar */}
                      <div className="relative h-full flex-1 rounded-t-lg bg-[#F6F8F6]">
                        {row.healthSanitation > 0 && (
                          <div
                            className="absolute inset-x-0 bottom-0 rounded-t-lg bg-[#1B614B] transition-opacity duration-150"
                            style={{
                              height: `${healthPct}%`,
                              minHeight: "8px",
                            }}
                          >
                            <span className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 text-xs font-semibold tabular-nums text-[#14362B]">
                              {row.healthSanitation}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* X-Axis District Label */}
                    <div className="flex h-9 items-center justify-center pt-2">
                      <span
                        className={cn(
                          "truncate text-center text-xs font-medium transition-colors sm:text-sm",
                          isHovered
                            ? "font-semibold text-[#14362B]"
                            : "text-[#18201D]"
                        )}
                        title={row.districtName}
                      >
                        {shortName}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Contextual Footer Strip + Automatic Pager When > 5 Districts */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EEF2EF] pt-4 text-sm text-[#4A5550]">
        <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-2">
          <span>Volume tertinggi</span>
          <span aria-hidden="true" className="hidden text-[#9AA8A1] sm:inline">
            ·
          </span>
          <strong className="font-semibold text-[#18201D]">
            {topDistrict.districtName.replace(/^Kecamatan\s+/i, "")}
          </strong>
        </div>

        {totalPages > 1 ? (
          <div className="flex items-center gap-2">
            <span className="text-sm tabular-nums text-[#4A5550]">
              {rangeStart}-{rangeEnd} dari {data.length} kecamatan
            </span>
            <button
              type="button"
              onClick={() => {
                setPage((p) => Math.max(0, p - 1));
                setHoveredIdx(null);
              }}
              disabled={safePage === 0}
              aria-label="Kecamatan sebelumnya"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DCE4DF] bg-white text-[#18201D] transition-colors hover:border-[#1B614B] hover:text-[#1B614B] disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                setPage((p) => Math.min(totalPages - 1, p + 1));
                setHoveredIdx(null);
              }}
              disabled={safePage >= totalPages - 1}
              aria-label="Kecamatan berikutnya"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DCE4DF] bg-white text-[#18201D] transition-colors hover:border-[#1B614B] hover:text-[#1B614B] disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <span className="font-medium tabular-nums text-[#18201D]">
            {topDistrict.total} laporan aktif &amp; selesai
          </span>
        )}
      </div>
    </div>
  );
}
