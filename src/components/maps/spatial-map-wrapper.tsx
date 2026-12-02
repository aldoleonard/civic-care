"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import type { CategoryDomain, PriorityLevel, ReportStatus } from "@prisma/client";
import { Check, ChevronDown, MapPin, RotateCcw } from "lucide-react";
import type {
  SpatialMapRecord,
  SpatialMapViewMode,
} from "@/components/maps/spatial-surveillance-map";
import {
  REPORT_STATUS_CONFIG,
  PRIORITY_LEVEL_CONFIG,
  CATEGORY_DOMAIN_CONFIG,
} from "@/lib/status-meta";
import { cn } from "@/lib/utils";

const SpatialSurveillanceMap = dynamic(
  () => import("./spatial-surveillance-map"),
  {
    ssr: false,
    loading: () => (
      <div
        aria-busy="true"
        aria-label="Memuat peta Kabupaten Cirebon"
        className="squircle-lg relative h-[380px] w-full overflow-hidden border border-[#DCE4DF] bg-[#F2F6F3] sm:h-[460px] lg:h-[520px]"
      >
        {/* Subtle Cartographic Contour & Road Grid Skeleton */}
        <svg
          aria-hidden="true"
          viewBox="0 0 960 520"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full"
        >
          <path
            d="M-40 120 C 180 90, 320 180, 560 140 C 740 110, 860 160, 1000 130"
            stroke="#DCE6DF"
            strokeWidth="2"
          />
          <path
            d="M-40 280 C 200 240, 380 340, 620 270 C 780 220, 880 290, 1000 260"
            stroke="#DCE6DF"
            strokeWidth="2"
          />
          <path
            d="M-40 420 C 210 380, 410 460, 660 400 C 800 370, 900 410, 1000 390"
            stroke="#E3ECE6"
            strokeWidth="1.5"
          />
          <path
            d="M220 -20 C 240 160, 200 320, 260 540"
            stroke="#DCE6DF"
            strokeWidth="1.5"
          />
          <path
            d="M540 -20 C 510 180, 580 340, 530 540"
            stroke="#DCE6DF"
            strokeWidth="1.5"
          />
          <path
            d="M780 -20 C 760 150, 820 310, 770 540"
            stroke="#E3ECE6"
            strokeWidth="1.5"
          />
        </svg>

        {/* Subtle Pulsing Marker Placeholders */}
        <span
          aria-hidden="true"
          className="absolute left-[26%] top-[34%] h-3.5 w-3.5 animate-pulse rounded-full bg-[#1B614B]/35 ring-4 ring-[#1B614B]/10"
        />
        <span
          aria-hidden="true"
          className="absolute left-[62%] top-[28%] h-3.5 w-3.5 animate-pulse rounded-full bg-[#0284C7]/35 ring-4 ring-[#0284C7]/10"
        />
        <span
          aria-hidden="true"
          className="absolute left-[48%] top-[68%] h-3.5 w-3.5 animate-pulse rounded-full bg-[#D97706]/35 ring-4 ring-[#D97706]/10"
        />

        {/* Mock Zoom Control Placeholder */}
        <div
          aria-hidden="true"
          className="squircle-sm absolute left-4 top-4 flex flex-col overflow-hidden border border-[#DCE4DF] bg-white/90"
        >
          <span className="h-8 w-8 border-b border-[#DCE4DF]" />
          <span className="h-8 w-8" />
        </div>

        {/* Clean Centered Loading Indicator */}
        <div className="absolute inset-0 flex items-center justify-center p-4">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-[#DCE4DF] bg-white px-5 py-2.5 text-sm font-semibold text-[#14362B] shadow-[0_6px_20px_rgba(14,38,30,0.08)]">
            <MapPin
              className="h-4 w-4 animate-pulse text-[#1B614B]"
              aria-hidden="true"
            />
            <span>Memuat peta Kabupaten Cirebon...</span>
          </div>
        </div>
      </div>
    ),
  }
);

interface FilterOption {
  value: string;
  label: string;
}

interface NonBlockingFilterSelectProps {
  ariaLabel: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
  align?: "left" | "right";
  className?: string;
}

/**
 * Lightweight accessible dropdown that never locks body scroll and
 * automatically closes when the user scrolls the page.
 */
function NonBlockingFilterSelect({
  ariaLabel,
  value,
  options,
  onChange,
  align = "left",
  className,
}: NonBlockingFilterSelectProps) {
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const selectedLabel =
    options.find((opt) => opt.value === value)?.label ?? options[0]?.label ?? "";

  React.useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    const handleScroll = (event: Event) => {
      if (
        containerRef.current &&
        event.target instanceof Node &&
        containerRef.current.contains(event.target)
      ) {
        return;
      }
      setOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "squircle-md flex min-h-11 w-full items-center justify-between gap-2 whitespace-nowrap border bg-white px-4 py-2.5 text-sm font-medium text-[#18201D] transition-colors focus:outline-none",
          open
            ? "border-[#1B614B]"
            : "border-[#DCE4DF] hover:border-[#1B614B]"
        )}
      >
        <span className="truncate">{selectedLabel}</span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "h-4 w-4 shrink-0 text-[#4A5550] transition-transform duration-200 ease-out",
            open && "rotate-180 text-[#1B614B]"
          )}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={ariaLabel}
          className={cn(
            "squircle-md absolute top-[calc(100%+6px)] z-[450] max-h-[216px] w-max min-w-full max-w-[min(340px,calc(100vw-2rem))] overflow-y-auto overflow-x-hidden overscroll-contain border border-[#DCE4DF] bg-white p-1.5 shadow-[0_10px_28px_-4px_rgba(14,38,30,0.14)]",
            align === "right" ? "right-0" : "left-0"
          )}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                className="w-full max-w-none"
              >
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={cn(
                    "squircle-sm flex h-10 w-full items-center justify-between gap-3 whitespace-nowrap px-3 text-left text-sm font-medium transition-colors",
                    isSelected
                      ? "bg-[#E7EFEA] font-semibold text-[#14362B]"
                      : "text-[#18201D] hover:bg-[#F4F7F5]"
                  )}
                >
                  <span>{opt.label}</span>
                  {isSelected && (
                    <Check
                      className="h-4 w-4 shrink-0 text-[#1B614B]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export interface SpatialMapWrapperProps {
  reports: SpatialMapRecord[];
  categories: Array<{ id: string; name: string; domain?: CategoryDomain }>;
  districts: Array<{ id: string; name: string }>;
  allowedStatuses?: ReportStatus[];
  detailBasePath?: string | null;
  heightClass?: string;
}

const DEFAULT_STATUSES: ReportStatus[] = [
  "SUBMITTED",
  "VERIFIED",
  "IN_PROGRESS",
  "RESOLVED",
  "REJECTED",
];

const ALL_PRIORITIES: PriorityLevel[] = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];

const DOMAIN_TABS: Array<{ key: "ALL" | CategoryDomain; label: string }> = [
  { key: "ALL", label: "Semua Domain" },
  {
    key: "INFRASTRUCTURE",
    label: CATEGORY_DOMAIN_CONFIG.INFRASTRUCTURE.filterLabel,
  },
  {
    key: "HEALTH_SANITATION",
    label: CATEGORY_DOMAIN_CONFIG.HEALTH_SANITATION.filterLabel,
  },
];

export function SpatialMapWrapper({
  reports,
  categories,
  districts,
  allowedStatuses = DEFAULT_STATUSES,
  detailBasePath = null,
  heightClass = "h-[380px] sm:h-[460px] lg:h-[520px]",
}: SpatialMapWrapperProps) {
  const [domainFilter, setDomainFilter] = React.useState<"ALL" | CategoryDomain>(
    "ALL"
  );
  const [statusFilter, setStatusFilter] = React.useState<"ALL" | ReportStatus>(
    "ALL"
  );
  const mapHostRef = React.useRef<HTMLDivElement>(null);
  const [shouldMountMap, setShouldMountMap] = React.useState(false);

  React.useEffect(() => {
    const node = mapHostRef.current;
    if (!node || shouldMountMap) return;
    if (typeof IntersectionObserver === "undefined") {
      setShouldMountMap(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldMountMap(true);
          observer.disconnect();
        }
      },
      { rootMargin: "320px 0px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [shouldMountMap]);
  const [priorityFilter, setPriorityFilter] = React.useState<
    "ALL" | PriorityLevel
  >("ALL");
  const [categoryFilter, setCategoryFilter] = React.useState<string>("");
  const [districtFilter, setDistrictFilter] = React.useState<string>("");
  const [viewMode, setViewMode] = React.useState<SpatialMapViewMode>("pin");

  const visibleCategories = React.useMemo(() => {
    if (domainFilter === "ALL") return categories;
    return categories.filter((c) => !c.domain || c.domain === domainFilter);
  }, [categories, domainFilter]);

  const handleDomainChange = (nextDomain: "ALL" | CategoryDomain) => {
    setDomainFilter(nextDomain);
    if (nextDomain !== "ALL" && categoryFilter) {
      const cat = categories.find((c) => c.id === categoryFilter);
      if (cat?.domain && cat.domain !== nextDomain) {
        setCategoryFilter("");
      }
    }
  };

  const filteredReports = React.useMemo(() => {
    return reports.filter((r) => {
      if (domainFilter !== "ALL" && r.categoryDomain !== domainFilter) {
        return false;
      }
      if (statusFilter !== "ALL" && r.status !== statusFilter) return false;
      if (priorityFilter !== "ALL" && r.priority !== priorityFilter) {
        return false;
      }
      if (categoryFilter && r.categoryId !== categoryFilter) return false;
      if (districtFilter && r.districtId !== districtFilter) return false;
      return true;
    });
  }, [
    reports,
    domainFilter,
    statusFilter,
    priorityFilter,
    categoryFilter,
    districtFilter,
  ]);

  const hasFilter =
    domainFilter !== "ALL" ||
    statusFilter !== "ALL" ||
    priorityFilter !== "ALL" ||
    Boolean(categoryFilter) ||
    Boolean(districtFilter);

  const categoryOptions: FilterOption[] = React.useMemo(
    () => [
      { value: "ALL", label: "Semua Kategori" },
      ...visibleCategories.map((c) => ({ value: c.id, label: c.name })),
    ],
    [visibleCategories]
  );

  const districtOptions: FilterOption[] = React.useMemo(
    () => [
      { value: "ALL", label: "Semua Kecamatan" },
      ...districts.map((d) => ({ value: d.id, label: d.name })),
    ],
    [districts]
  );

  const statusOptions: FilterOption[] = React.useMemo(
    () => [
      { value: "ALL", label: "Semua Status" },
      ...allowedStatuses.map((st) => ({
        value: st,
        label: REPORT_STATUS_CONFIG[st].label,
      })),
    ],
    [allowedStatuses]
  );

  const priorityOptions: FilterOption[] = React.useMemo(
    () => [
      { value: "ALL", label: "Semua Prioritas" },
      ...ALL_PRIORITIES.map((prio) => ({
        value: prio,
        label: `Prioritas ${PRIORITY_LEVEL_CONFIG[prio].label}`,
      })),
    ],
    []
  );

  return (
    <div className="space-y-5">
      {/* Top Bar: Clean 2-Row Tablet/Landscape Flow, Single Row on XL Desktop */}
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div
          role="tablist"
          aria-label="Filter Domain Laporan"
          className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center"
        >
          {DOMAIN_TABS.map((tab, idx) => {
            const isActive = domainFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleDomainChange(tab.key)}
                className={cn(
                  "inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]",
                  idx === 0 && "col-span-2 sm:col-span-1",
                  isActive
                    ? "border-[#1B614B] bg-[#1B614B] text-white"
                    : "border-[#DCE4DF] bg-white text-[#4A5550] hover:border-[#1B614B] hover:text-[#14362B]"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between xl:w-auto xl:justify-end">
          <div
            role="tablist"
            aria-label="Mode Tampilan Peta"
            className="flex w-full items-center gap-1 rounded-full border border-[#DCE4DF] bg-[#F4F7F5] p-1 sm:w-fit"
          >
            {(
              [
                { key: "pin", label: "Mode Pin" },
                { key: "heatmap", label: "Mode Heatmap" },
              ] as const
            ).map((mode) => {
              const selected = viewMode === mode.key;
              return (
                <button
                  key={mode.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setViewMode(mode.key)}
                  className={cn(
                    "inline-flex h-9 flex-1 items-center justify-center whitespace-nowrap rounded-full px-3.5 text-sm leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B] sm:flex-none",
                    selected
                      ? "bg-white font-semibold text-[#14362B] shadow-[0_1px_3px_rgba(14,38,30,0.10)]"
                      : "font-medium text-[#4A5550] hover:text-[#18201D]"
                  )}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>

          <div className="flex shrink-0 items-baseline gap-2 border-l-2 border-[#1B614B] pl-3">
            <span className="font-display text-lg font-bold tabular-nums text-[#0E261E]">
              {filteredReports.length}
              <span className="font-normal text-[#4A5550]">
                /{reports.length}
              </span>
            </span>
            <span className="whitespace-nowrap text-sm font-medium text-[#4A5550]">
              titik terpantau
            </span>
          </div>
        </div>
      </div>

      {/* Filter Row: Balanced Dropdowns + Matching-Height Reset Button */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:flex lg:items-center">
        <NonBlockingFilterSelect
          ariaLabel="Filter Kategori"
          value={categoryFilter || "ALL"}
          options={categoryOptions}
          onChange={(val) => setCategoryFilter(val === "ALL" ? "" : val)}
          className="w-full lg:min-w-0 lg:flex-1"
        />

        <NonBlockingFilterSelect
          ariaLabel="Filter Kecamatan"
          value={districtFilter || "ALL"}
          options={districtOptions}
          onChange={(val) => setDistrictFilter(val === "ALL" ? "" : val)}
          className="w-full lg:min-w-0 lg:flex-1"
        />

        <NonBlockingFilterSelect
          ariaLabel="Filter Status"
          value={statusFilter}
          options={statusOptions}
          onChange={(val) => setStatusFilter(val as "ALL" | ReportStatus)}
          className="w-full lg:min-w-0 lg:flex-1"
        />

        <NonBlockingFilterSelect
          ariaLabel="Filter Prioritas"
          value={priorityFilter}
          options={priorityOptions}
          onChange={(val) => setPriorityFilter(val as "ALL" | PriorityLevel)}
          align="right"
          className="w-full lg:min-w-0 lg:flex-1"
        />

        {hasFilter && (
          <button
            type="button"
            onClick={() => {
              setDomainFilter("ALL");
              setStatusFilter("ALL");
              setPriorityFilter("ALL");
              setCategoryFilter("");
              setDistrictFilter("");
            }}
            className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#1B614B] px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#144B3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B] sm:col-span-2 lg:w-auto"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Filter</span>
          </button>
        )}
      </div>

      {/* Interactive Map Canvas (Lazy-mounted when near viewport to keep initial load light) */}
      <div
        ref={mapHostRef}
        className="squircle-lg overflow-hidden bg-[#F2F6F3] ring-1 ring-[#DCE4DF]"
      >
        {shouldMountMap ? (
          <SpatialSurveillanceMap
            reports={filteredReports}
            viewMode={viewMode}
            detailBasePath={detailBasePath}
            heightClass={heightClass}
          />
        ) : (
          <div
            aria-busy="true"
            aria-label="Menyiapkan peta Kabupaten Cirebon"
            className={cn(
              "flex w-full items-center justify-center bg-[#F2F6F3] text-sm font-medium text-[#4A5550]",
              heightClass
            )}
          >
            Memuat peta Kabupaten Cirebon...
          </div>
        )}
      </div>

      {/* Distinct Semantic Pin or Heatmap Legend */}
      {viewMode === "heatmap" ? (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-sm font-medium text-[#4A5550]">
          <span className="font-semibold text-[#18201D]">
            Intensitas Klaster:
          </span>
          {[
            { label: "Rendah (1 laporan)", hex: "#1B614B" },
            { label: "Sedang (2-3 laporan)", hex: "#D97706" },
            { label: "Tinggi / Darurat (4+ laporan)", hex: "#DC2626" },
          ].map((item) => (
            <span key={item.label} className="inline-flex items-center gap-2">
              <svg
                width="10"
                height="10"
                viewBox="0 0 10 10"
                aria-hidden="true"
                className="h-2.5 w-2.5 shrink-0"
              >
                <circle cx="5" cy="5" r="5" fill={item.hex} />
              </svg>
              <span>{item.label}</span>
            </span>
          ))}
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-sm font-medium text-[#4A5550]">
          <span className="font-semibold text-[#18201D]">Keterangan Pin:</span>
          {allowedStatuses.map((st) => (
            <span key={st} className="inline-flex items-center gap-2">
              <span
                className="h-3 w-3 rounded-full ring-2 ring-white"
                style={{ backgroundColor: REPORT_STATUS_CONFIG[st].hex }}
              />
              {REPORT_STATUS_CONFIG[st].label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
