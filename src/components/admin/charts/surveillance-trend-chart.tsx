"use client";

import * as React from "react";
import type { SurveillanceTrendPoint } from "@/lib/analytics";
import { cn } from "@/lib/utils";

interface SurveillanceTrendChartProps {
  data: SurveillanceTrendPoint[];
}

type SeriesMode = "ALL" | "HEALTH" | "INFRA";

const PLOT_HEIGHT = 256;
const PAD_TOP = 16;
const PAD_BOTTOM = 12;
const PAD_X = 14;

/**
 * Generates a smooth horizontal-tangent cubic Bezier curve that stays strictly
 * bounded between consecutive Y values (never dips below 0 or overshoots peaks).
 */
function buildSmoothPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  const segments: string[] = [`M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`];
  for (let i = 0; i < points.length - 1; i += 1) {
    const curr = points[i];
    const next = points[i + 1];
    const midX = (curr.x + next.x) / 2;
    segments.push(
      `C ${midX.toFixed(1)} ${curr.y.toFixed(1)}, ${midX.toFixed(1)} ${next.y.toFixed(1)}, ${next.x.toFixed(1)} ${next.y.toFixed(1)}`
    );
  }
  return segments.join(" ");
}

function buildSmoothAreaPath(
  points: Array<{ x: number; y: number }>,
  baselineY: number
): string {
  if (points.length === 0) return "";
  const curve = buildSmoothPath(points);
  const last = points[points.length - 1];
  const first = points[0];
  return `${curve} L ${last.x.toFixed(1)} ${baselineY.toFixed(1)} L ${first.x.toFixed(1)} ${baselineY.toFixed(1)} Z`;
}

export function SurveillanceTrendChart({ data }: SurveillanceTrendChartProps) {
  const [mode, setMode] = React.useState<SeriesMode>("ALL");
  const [hoveredIdx, setHoveredIdx] = React.useState<number | null>(null);
  const plotRef = React.useRef<HTMLDivElement>(null);
  const [plotWidth, setPlotWidth] = React.useState(720);

  React.useEffect(() => {
    const el = plotRef.current;
    if (!el) return;

    const updateWidth = () => {
      const nextWidth = Math.max(240, Math.round(el.clientWidth));
      setPlotWidth(nextWidth);
    };

    updateWidth();
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(updateWidth);
      observer.observe(el);
      return () => observer.disconnect();
    }
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  if (data.length === 0) {
    return (
      <div className="squircle-md flex min-h-[280px] items-center justify-center border border-dashed border-[#DCE4DF] bg-[#F8FAF8] text-sm text-[#4A5550]">
        Belum ada riwayat harian untuk ditampilkan.
      </div>
    );
  }

  const showHealth = mode === "ALL" || mode === "HEALTH";
  const showInfra = mode === "ALL" || mode === "INFRA";

  const maxValue = Math.max(
    ...data.flatMap((d) => [
      showHealth ? d.healthSanitation : 0,
      showInfra ? d.infrastructure : 0,
    ]),
    1
  );
  const yCeiling = Math.max(4, Math.ceil(maxValue));
  const yTicks = Array.from({ length: yCeiling + 1 }, (_, i) => yCeiling - i);

  const usableW = Math.max(1, plotWidth - PAD_X * 2);
  const usableH = PLOT_HEIGHT - PAD_TOP - PAD_BOTTOM;
  const baselineY = PLOT_HEIGHT - PAD_BOTTOM;

  const getX = (idx: number) =>
    data.length === 1
      ? plotWidth / 2
      : PAD_X + (idx / (data.length - 1)) * usableW;
  const getY = (val: number) => baselineY - (val / yCeiling) * usableH;

  const healthPoints = data.map((d, idx) => ({
    x: getX(idx),
    y: getY(d.healthSanitation),
  }));
  const infraPoints = data.map((d, idx) => ({
    x: getX(idx),
    y: getY(d.infrastructure),
  }));

  const totalHealth = data.reduce((sum, d) => sum + d.healthSanitation, 0);
  const totalInfra = data.reduce((sum, d) => sum + d.infrastructure, 0);

  const mid = Math.floor(data.length / 2);
  const firstHalfHealth = data
    .slice(0, mid)
    .reduce((sum, d) => sum + d.healthSanitation, 0);
  const secondHalfHealth = data
    .slice(mid)
    .reduce((sum, d) => sum + d.healthSanitation, 0);
  const healthDelta = secondHalfHealth - firstHalfHealth;

  const hoveredPoint = hoveredIdx !== null ? data[hoveredIdx] : null;
  const hoveredXPercent =
    hoveredIdx !== null ? (getX(hoveredIdx) / plotWidth) * 100 : 50;

  return (
    <div className="flex flex-1 flex-col justify-between gap-6">
      {/* Legend + Consistent Dashboard Apple Segmented Control */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-6 text-sm font-medium text-[#4A5550]">
          {showHealth && (
            <span className="inline-flex items-center gap-2">
              <span className="inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full bg-[#1B614B]" />
              <span>Penyakit &amp; Sanitasi</span>
              <span className="font-semibold tabular-nums text-[#18201D]">
                ({totalHealth})
              </span>
            </span>
          )}
          {showInfra && (
            <span className="inline-flex items-center gap-2">
              <span className="inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full bg-[#C48329]" />
              <span>Infrastruktur Publik</span>
              <span className="font-semibold tabular-nums text-[#18201D]">
                ({totalInfra})
              </span>
            </span>
          )}
        </div>

        <div
          role="tablist"
          aria-label="Filter seri grafik tren"
          className="civic-scrollbar-none flex w-full items-center gap-1 overflow-x-auto rounded-full border border-[#DCE4DF] bg-[#F4F7F5] p-1 sm:w-fit sm:max-w-full"
        >
          {(
            [
              { key: "ALL", label: "Semua" },
              { key: "HEALTH", label: "Kesehatan" },
              { key: "INFRA", label: "Infrastruktur" },
            ] as Array<{ key: SeriesMode; label: string }>
          ).map((tab) => {
            const active = mode === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(tab.key)}
                className={cn(
                  "inline-flex h-9 flex-1 shrink-0 items-center justify-center rounded-full px-3 text-sm leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B] sm:flex-none sm:px-4",
                  active
                    ? "bg-white font-semibold text-[#14362B] shadow-[0_1px_3px_rgba(14,38,30,0.10)]"
                    : "font-medium text-[#4A5550] hover:text-[#18201D]"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* True 1:1 Native-Pixel SVG Trend Plot (Zero Aspect Stretching) */}
      <div className="relative pt-2">
        <div className="flex gap-3">
          {/* Y-Axis Scale */}
          <div
            aria-hidden="true"
            className="flex w-6 shrink-0 flex-col justify-between pb-9 pt-3 text-right text-sm tabular-nums text-[#6B7671]"
          >
            {yTicks.map((tick) => (
              <span key={tick} className="leading-none">
                {tick}
              </span>
            ))}
          </div>

          <div className="relative min-w-0 flex-1">
            {/* Pure White Elevated Floating Tooltip */}
            {hoveredPoint && hoveredIdx !== null && (
              <div
                className={cn(
                  "squircle-sm pointer-events-none absolute -top-2 z-30 w-max min-w-[196px] -translate-y-full border border-[#DCE4DF] bg-white px-4 py-3 text-[#18201D] shadow-[0_10px_28px_rgba(14,38,30,0.12)]",
                  hoveredIdx <= 1
                    ? "left-0"
                    : hoveredIdx >= data.length - 2
                      ? "right-0"
                      : "-translate-x-1/2"
                )}
                style={
                  hoveredIdx > 1 && hoveredIdx < data.length - 2
                    ? { left: `${hoveredXPercent}%` }
                    : undefined
                }
              >
                <div className="flex items-center justify-between gap-4 border-b border-[#EEF2EF] pb-2">
                  <span className="text-sm font-bold text-[#18201D]">
                    {hoveredPoint.fullDateLabel}
                  </span>
                  <span className="text-sm font-semibold tabular-nums text-[#4A5550]">
                    {hoveredPoint.total} laporan
                  </span>
                </div>
                <div className="mt-2 space-y-1.5 text-sm tabular-nums">
                  {showHealth && (
                    <div className="flex items-center justify-between gap-4">
                      <span className="inline-flex items-center gap-2 text-[#4A5550]">
                        <span className="inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full bg-[#1B614B]" />
                        Kesehatan
                      </span>
                      <span className="font-semibold text-[#1B614B]">
                        {hoveredPoint.healthSanitation}
                      </span>
                    </div>
                  )}
                  {showInfra && (
                    <div className="flex items-center justify-between gap-4">
                      <span className="inline-flex items-center gap-2 text-[#4A5550]">
                        <span className="inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full bg-[#C48329]" />
                        Infrastruktur
                      </span>
                      <span className="font-semibold text-[#18201D]">
                        {hoveredPoint.infrastructure}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div
              ref={plotRef}
              className="relative w-full"
              style={{ height: `${PLOT_HEIGHT}px` }}
            >
              <svg
                width={plotWidth}
                height={PLOT_HEIGHT}
                viewBox={`0 0 ${plotWidth} ${PLOT_HEIGHT}`}
                className="block h-full w-full overflow-visible"
                role="img"
                aria-label="Grafik tren harian kasus kesehatan dan infrastruktur"
              >
                <defs>
                  <linearGradient id="civicHealthFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1B614B" stopOpacity="0.14" />
                    <stop offset="100%" stopColor="#1B614B" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="civicInfraFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#C48329" stopOpacity="0.12" />
                    <stop offset="100%" stopColor="#C48329" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Horizontal Guide Lines */}
                {yTicks.map((tick) => {
                  const y = getY(tick);
                  return (
                    <line
                      key={tick}
                      x1={0}
                      x2={plotWidth}
                      y1={y}
                      y2={y}
                      stroke={tick === 0 ? "#CBD5CE" : "#EEF2EF"}
                      strokeWidth={1}
                    />
                  );
                })}

                {/* Active Vertical Crosshair */}
                {hoveredIdx !== null && (
                  <line
                    x1={getX(hoveredIdx)}
                    x2={getX(hoveredIdx)}
                    y1={PAD_TOP}
                    y2={baselineY}
                    stroke="#CBD5CE"
                    strokeWidth={1}
                    strokeDasharray="3 3"
                  />
                )}

                {/* Subtle Area Fills */}
                {showInfra && (
                  <path
                    d={buildSmoothAreaPath(infraPoints, baselineY)}
                    fill="url(#civicInfraFill)"
                  />
                )}
                {showHealth && (
                  <path
                    d={buildSmoothAreaPath(healthPoints, baselineY)}
                    fill="url(#civicHealthFill)"
                  />
                )}

                {/* Smooth Trend Curves */}
                {showInfra && (
                  <path
                    d={buildSmoothPath(infraPoints)}
                    fill="none"
                    stroke="#C48329"
                    strokeWidth={2.25}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
                {showHealth && (
                  <path
                    d={buildSmoothPath(healthPoints)}
                    fill="none"
                    stroke="#1B614B"
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {/* Mathematically True 1:1 Circular Data Markers */}
                {data.map((d, idx) => {
                  const isActive = hoveredIdx === idx;
                  return (
                    <g key={d.dateKey}>
                      {showInfra && (d.infrastructure > 0 || isActive) && (
                        <circle
                          cx={infraPoints[idx].x}
                          cy={infraPoints[idx].y}
                          r={isActive ? 5 : 3.5}
                          fill="#FFFFFF"
                          stroke="#C48329"
                          strokeWidth={2.25}
                        />
                      )}
                      {showHealth && (d.healthSanitation > 0 || isActive) && (
                        <circle
                          cx={healthPoints[idx].x}
                          cy={healthPoints[idx].y}
                          r={isActive ? 5.5 : 3.75}
                          fill="#FFFFFF"
                          stroke="#1B614B"
                          strokeWidth={2.5}
                        />
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* Full-Height Interactive Hover Hit Columns */}
              <div
                className="absolute inset-0 grid"
                style={{
                  gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))`,
                }}
              >
                {data.map((d, idx) => (
                  <button
                    key={d.dateKey}
                    type="button"
                    aria-label={`${d.fullDateLabel}: ${d.healthSanitation} kesehatan, ${d.infrastructure} infrastruktur`}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    onFocus={() => setHoveredIdx(idx)}
                    onBlur={() => setHoveredIdx(null)}
                    className="h-full w-full cursor-pointer bg-transparent focus:outline-none"
                  />
                ))}
              </div>
            </div>

            {/* X-Axis Dates */}
            <div className="flex h-9 items-center justify-between pt-2 text-xs tabular-nums text-[#4A5550] sm:text-sm">
              {data.map((d, idx) => {
                const showMobile =
                  idx === 0 ||
                  idx === data.length - 1 ||
                  idx % Math.max(1, Math.floor(data.length / 4)) === 0;
                return (
                  <span
                    key={d.dateKey}
                    className={cn(
                      "transition-colors",
                      hoveredIdx === idx && "font-semibold text-[#14362B]",
                      !showMobile && "hidden sm:inline"
                    )}
                  >
                    {d.shortLabel}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Contextual Surveillance Summary Footer */}
      <div className="flex flex-col gap-2 border-t border-[#EEF2EF] pt-4 text-sm text-[#4A5550] sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
        <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-2">
          <span>Tren kasus kesehatan</span>
          <span aria-hidden="true" className="hidden text-[#9AA8A1] sm:inline">
            ·
          </span>
          <strong
            className={cn(
              "font-semibold tabular-nums",
              healthDelta > 0
                ? "text-[#B45309]"
                : healthDelta < 0
                  ? "text-[#1B614B]"
                  : "text-[#18201D]"
            )}
          >
            {healthDelta > 0
              ? `Naik +${healthDelta} kasus di paruh terakhir`
              : healthDelta < 0
                ? `Turun ${Math.abs(healthDelta)} kasus di paruh terakhir`
                : "Stabil sepanjang periode pantau"}
          </strong>
        </div>
        <span className="tabular-nums text-[#4A5550]">
          {data.length} hari pengamatan
        </span>
      </div>
    </div>
  );
}
