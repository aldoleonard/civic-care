"use client";

import * as React from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import type { ReportStatus } from "@prisma/client";
import { Search, X, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export interface FilterOption {
  id: string;
  name: string;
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
  activeDistrictId: string;
  activeCategoryId: string;
  activeSearch: string;
}

const STATUS_TABS: Array<{
  key: "ALL" | ReportStatus;
  label: string;
}> = [
  { key: "ALL", label: "Semua" },
  { key: "SUBMITTED", label: "Perlu Verifikasi" },
  { key: "VERIFIED", label: "Terverifikasi" },
  { key: "IN_PROGRESS", label: "Sedang Ditangani" },
  { key: "RESOLVED", label: "Selesai" },
  { key: "REJECTED", label: "Ditolak" },
];

export function QueueFilters({
  counts,
  districts,
  categories,
  activeStatus,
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
    Boolean(activeDistrictId) ||
    Boolean(activeCategoryId) ||
    Boolean(activeSearch);

  return (
    <div className="space-y-3">
      {/* Status Tabs with Live Monospace Counters */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-zinc-200 pb-px">
        {STATUS_TABS.map((tab) => {
          const isActive = activeStatus === tab.key;
          const count = counts[tab.key];

          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => updateParams({ status: tab.key })}
              className={cn(
                "relative inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600",
                isActive
                  ? "border-blue-600 text-zinc-950"
                  : "border-transparent text-zinc-500 hover:border-zinc-300 hover:text-zinc-900"
              )}
            >
              <span>{tab.label}</span>
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 font-mono text-[11px] tabular-nums",
                  isActive
                    ? "bg-blue-50 text-blue-700 font-semibold"
                    : "bg-zinc-100 text-zinc-500"
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Recessed Search & Dropdown Filter Bar */}
      <div className="flex flex-col gap-3 rounded-lg border border-zinc-200/80 bg-zinc-50/80 p-3 lg:flex-row lg:items-center lg:justify-between">
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-1 items-center gap-2"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
            <Input
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Cari nomor tiket (CC-...) atau judul laporan..."
              className="h-9 rounded-md border-zinc-200 bg-white pl-9 text-xs shadow-none"
            />
          </div>
          <Button type="submit" variant="outline" size="sm" className="h-9">
            Cari
          </Button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs text-zinc-500">
            <SlidersHorizontal className="h-3.5 w-3.5 text-zinc-400" />
            <span className="hidden sm:inline">Filter:</span>
          </div>

          <select
            aria-label="Filter Wilayah"
            value={activeDistrictId}
            onChange={(e) => updateParams({ districtId: e.target.value || null })}
            className="h-9 rounded-md border border-zinc-200 bg-white px-2.5 text-xs text-zinc-800 focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/20"
          >
            <option value="">Semua Wilayah</option>
            {districts.map((dist) => (
              <option key={dist.id} value={dist.id}>
                {dist.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter Kategori"
            value={activeCategoryId}
            onChange={(e) => updateParams({ categoryId: e.target.value || null })}
            className="h-9 rounded-md border border-zinc-200 bg-white px-2.5 text-xs text-zinc-800 focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/20"
          >
            <option value="">Semua Kategori</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchValue("");
                router.push(pathname);
              }}
              className="h-9 text-xs text-zinc-600"
            >
              <X className="h-3.5 w-3.5" />
              <span>Reset</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
