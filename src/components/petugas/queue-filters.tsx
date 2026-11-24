"use client";

import * as React from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import type {
  CategoryDomain,
  PriorityLevel,
  ReportStatus,
} from "@prisma/client";
import { Check, ChevronDown, RotateCcw, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  CATEGORY_DOMAIN_CONFIG,
  PRIORITY_LEVEL_CONFIG,
} from "@/lib/status-meta";

export interface FilterOption {
  id: string;
  name: string;
  domain?: CategoryDomain;
}

export interface StatusCounts {
  ALL: number;
  SUBMITTED: number;
  VERIFIED: number;
  IN_PROGRESS: number;
  RESOLVED: number;
  REJECTED: number;
}

export interface QueueFiltersProps {
  counts: StatusCounts;
  districts: FilterOption[];
  categories: FilterOption[];
  activeStatus: string;
  activeDomain: string;
  activePriority: string;
  activeSla: string;
  activeDistrictId: string;
  activeCategoryId: string;
  activeSearch: string;
}

const STATUS_TABS: Array<{
  key: "ALL" | ReportStatus;
  label: string;
}> = [
  { key: "ALL", label: "Semua" },
  { key: "SUBMITTED", label: "Menunggu" },
  { key: "VERIFIED", label: "Terverifikasi" },
  { key: "IN_PROGRESS", label: "Ditangani" },
  { key: "RESOLVED", label: "Selesai" },
  { key: "REJECTED", label: "Ditolak" },
];

const PRIORITIES: PriorityLevel[] = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];

const DOMAIN_TABS: Array<{ key: "" | CategoryDomain; label: string }> = [
  { key: "", label: "Semua Domain" },
  {
    key: "INFRASTRUCTURE",
    label: CATEGORY_DOMAIN_CONFIG.INFRASTRUCTURE.filterLabel,
  },
  {
    key: "HEALTH_SANITATION",
    label: CATEGORY_DOMAIN_CONFIG.HEALTH_SANITATION.filterLabel,
  },
];

interface QueueDropdownProps {
  ariaLabel: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
  align?: "left" | "right";
  className?: string;
}

function QueueDropdown({
  ariaLabel,
  value,
  options,
  onChange,
  align = "left",
  className,
}: QueueDropdownProps) {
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

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("scroll", handleScroll, {
      passive: true,
      capture: true,
    });
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("scroll", handleScroll, true);
      document.removeEventListener("keydown", handleKeyDown);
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
          "squircle-md flex min-h-11 w-full items-center justify-between gap-2 whitespace-nowrap border bg-white px-4 py-2.5 text-sm font-medium text-[#18201D] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]",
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
            "squircle-md absolute top-[calc(100%+6px)] z-30 max-h-[216px] w-max min-w-full max-w-[min(320px,calc(100vw-2rem))] overflow-y-auto overflow-x-hidden overscroll-contain border border-[#DCE4DF] bg-white p-1.5 shadow-[0_10px_28px_-4px_rgba(14,38,30,0.14)]",
            align === "right" ? "right-0" : "left-0"
          )}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li
                key={opt.value || "ALL"}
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

export function QueueFilters({
  counts,
  districts,
  categories,
  activeStatus,
  activeDomain,
  activePriority,
  activeSla,
  activeDistrictId,
  activeCategoryId,
  activeSearch,
}: QueueFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [searchValue, setSearchValue] = React.useState(activeSearch);

  React.useEffect(() => {
    setSearchValue(activeSearch);
  }, [activeSearch]);

  const updateParams = React.useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      // Always reset pagination to page 1 when filters or search change
      params.delete("page");
      Object.entries(updates).forEach(([key, value]) => {
        if (!value || value === "ALL") {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      });
      const qs = params.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname);
    },
    [pathname, router, searchParams]
  );

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    updateParams({ q: searchValue.trim() || null });
  };

  const hasActiveFilters =
    activeStatus !== "ALL" ||
    Boolean(activeDomain) ||
    Boolean(activePriority) ||
    Boolean(activeSla) ||
    Boolean(activeDistrictId) ||
    Boolean(activeCategoryId) ||
    Boolean(activeSearch);

  const visibleCategories = React.useMemo(() => {
    if (!activeDomain) return categories;
    return categories.filter((c) => !c.domain || c.domain === activeDomain);
  }, [categories, activeDomain]);

  const priorityOptions = React.useMemo(
    () => [
      { value: "", label: "Semua Prioritas" },
      ...PRIORITIES.map((p) => ({
        value: p,
        label: `Prioritas ${PRIORITY_LEVEL_CONFIG[p].label}`,
      })),
    ],
    []
  );

  const slaOptions = React.useMemo(
    () => [
      { value: "", label: "Semua SLA" },
      { value: "BREACHED", label: "Lewat Tenggat" },
      { value: "DUE_SOON", label: "Tenggat < 24 Jam" },
    ],
    []
  );

  const districtOptions = React.useMemo(
    () => [
      { value: "", label: "Semua Kecamatan" },
      ...districts.map((d) => ({ value: d.id, label: d.name })),
    ],
    [districts]
  );

  const categoryOptions = React.useMemo(
    () => [
      { value: "", label: "Semua Kategori" },
      ...visibleCategories.map((c) => ({ value: c.id, label: c.name })),
    ],
    [visibleCategories]
  );

  return (
    <div className="space-y-4">
      {/* Row 1: Domain Pills + Clean Tabular Status Tabs */}
      <div className="flex flex-col justify-between gap-3 xl:flex-row xl:items-center">
        <div
          role="tablist"
          aria-label="Filter Domain Antrean"
          className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center"
        >
          {DOMAIN_TABS.map((tab, idx) => {
            const isActive = activeDomain === tab.key;
            return (
              <button
                key={tab.key || "ALL"}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() =>
                  updateParams({
                    domain: tab.key || null,
                    categoryId: null,
                  })
                }
                className={cn(
                  "inline-flex min-h-11 items-center justify-center rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]",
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

        {/* Apple-Style Segmented Status Control (Clear Tier-2 Hierarchy vs Solid Domain Pills) */}
        <div
          role="tablist"
          aria-label="Filter Status Antrean"
          className="civic-scrollbar-none flex w-full items-center gap-1 overflow-x-auto rounded-full border border-[#DCE4DF] bg-[#F4F7F5] p-1 sm:w-fit sm:max-w-full"
        >
          {STATUS_TABS.map((tab) => {
            const count = counts[tab.key];
            const isSelected = activeStatus === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => updateParams({ status: tab.key })}
                className={cn(
                  "inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-full px-3.5 text-sm leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]",
                  isSelected
                    ? "bg-white font-semibold text-[#14362B] shadow-[0_1px_3px_rgba(14,38,30,0.10)]"
                    : "font-medium text-[#4A5550] hover:text-[#18201D]"
                )}
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    "text-xs font-semibold leading-none tabular-nums",
                    isSelected ? "text-[#1B614B]" : "text-[#6B7671]"
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Row 2: Search Input + Equal Dropdowns + Matching-Height Reset Button */}
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
        <form
          onSubmit={handleSearchSubmit}
          className="relative flex flex-1 items-center"
        >
          <Search
            className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#4A5550]"
            aria-hidden="true"
          />
          <input
            type="text"
            inputMode="search"
            enterKeyHint="search"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="Cari nomor tiket (CC-...) atau judul laporan..."
            className="squircle-md min-h-11 w-full border border-[#DCE4DF] bg-white py-2.5 pl-10 pr-10 text-base text-[#18201D] placeholder:text-[#4A5550]/80 transition-colors focus:border-[#1B614B] focus:outline-none sm:text-sm"
          />
          {searchValue && (
            <button
              type="button"
              onClick={() => {
                setSearchValue("");
                if (activeSearch) updateParams({ q: null });
              }}
              aria-label="Hapus pencarian"
              className="absolute right-1.5 flex h-8 w-8 items-center justify-center rounded-full text-[#4A5550] transition-colors hover:bg-[#F4F7F5] hover:text-[#18201D]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </form>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:flex xl:items-center">
          <QueueDropdown
            ariaLabel="Filter prioritas"
            value={activePriority}
            options={priorityOptions}
            onChange={(val) => updateParams({ priority: val || null })}
            className="w-full xl:w-[168px]"
          />

          <QueueDropdown
            ariaLabel="Filter status SLA"
            value={activeSla}
            options={slaOptions}
            onChange={(val) => updateParams({ sla: val || null })}
            className="w-full xl:w-[164px]"
          />

          <QueueDropdown
            ariaLabel="Filter kecamatan"
            value={activeDistrictId}
            options={districtOptions}
            onChange={(val) => updateParams({ districtId: val || null })}
            className="w-full xl:w-[178px]"
          />

          <QueueDropdown
            ariaLabel="Filter kategori"
            value={activeCategoryId}
            options={categoryOptions}
            onChange={(val) => updateParams({ categoryId: val || null })}
            align="right"
            className="w-full xl:w-[196px]"
          />

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchValue("");
                router.push(pathname);
              }}
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#1B614B] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#144B3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B] sm:col-span-2 lg:col-span-4 xl:w-auto"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset Filter</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
