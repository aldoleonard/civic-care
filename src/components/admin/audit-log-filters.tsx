"use client";

import * as React from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import type { AuditEntityType, Role } from "@prisma/client";
import { RotateCcw, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AuditEntityCounts {
  ALL: number;
  REPORT: number;
  BLOG_POST: number;
  MASTER_DATA: number;
}

export interface AuditLogFiltersProps {
  counts: AuditEntityCounts;
  activeSearch: string;
  activeEntityType: string;
  activeRole: string;
}

const ENTITY_TABS: Array<{ key: "" | AuditEntityType; label: string }> = [
  { key: "", label: "Semua" },
  { key: "REPORT", label: "Laporan" },
  { key: "BLOG_POST", label: "Buletin" },
  { key: "MASTER_DATA", label: "Data Master" },
];

const ROLE_TABS: Array<{ key: "" | Role; label: string }> = [
  { key: "", label: "Semua Peran" },
  { key: "ADMIN", label: "Admin" },
  { key: "PETUGAS", label: "Petugas" },
  { key: "WARGA", label: "Warga" },
];

export function AuditLogFilters({
  counts,
  activeSearch,
  activeEntityType,
  activeRole,
}: AuditLogFiltersProps) {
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

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    updateParams({ q: searchValue.trim() || null });
  };

  const hasFilters =
    Boolean(activeSearch) || Boolean(activeEntityType) || Boolean(activeRole);

  return (
    <div className="space-y-4">
      {/* Row 1: Entity Segmented Control + Role Filter Pills */}
      <div className="flex flex-col justify-between gap-3 xl:flex-row xl:items-center">
        <div
          role="tablist"
          aria-label="Filter Tipe Aktivitas"
          className="civic-scrollbar-none flex w-full items-center gap-1 overflow-x-auto rounded-full border border-[#DCE4DF] bg-[#F4F7F5] p-1 sm:w-fit sm:max-w-full"
        >
          {ENTITY_TABS.map((tab) => {
            const isSelected = activeEntityType === tab.key;
            const count =
              tab.key === "" ? counts.ALL : counts[tab.key];
            return (
              <button
                key={tab.key || "ALL"}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => updateParams({ entityType: tab.key || null })}
                className={cn(
                  "inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-full px-4 text-sm leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]",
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

        <div
          role="tablist"
          aria-label="Filter Peran Aktor"
          className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center"
        >
          {ROLE_TABS.map((tab) => {
            const isActive = activeRole === tab.key;
            return (
              <button
                key={tab.key || "ALL"}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => updateParams({ role: tab.key || null })}
                className={cn(
                  "inline-flex min-h-11 items-center justify-center rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]",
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
      </div>

      {/* Row 2: Search Input + Matching-Height Reset Button */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <form
          onSubmit={handleSubmit}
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
            placeholder="Cari nomor tiket (CC-...), slug buletin, atau isi catatan..."
            className="squircle-md min-h-11 w-full border border-[#DCE4DF] bg-white py-2.5 pl-10 pr-10 text-base text-[#18201D] placeholder:text-[#4A5550]/75 transition-colors focus:border-[#1B614B] focus:outline-none focus:ring-1 focus:ring-[#1B614B] sm:text-sm"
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

        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setSearchValue("");
              router.push(pathname);
            }}
            className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#1B614B] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#144B3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B] sm:w-auto"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Filter</span>
          </button>
        )}
      </div>
    </div>
  );
}
