"use client";

import * as React from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import type { ReportStatus, Role } from "@prisma/client";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { REPORT_STATUS_CONFIG, ROLE_BADGE_CONFIG } from "@/lib/status-config";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export interface AuditLogFiltersProps {
  activeSearch: string;
  activeStatus: string;
  activeRole: string;
}

const STATUSES: ReportStatus[] = [
  "SUBMITTED",
  "VERIFIED",
  "IN_PROGRESS",
  "RESOLVED",
  "REJECTED",
];

const ROLES: Role[] = ["WARGA", "PETUGAS", "ADMIN"];

export function AuditLogFilters({
  activeSearch,
  activeStatus,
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
      // Reset pagination to page 1 when filters change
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
    Boolean(activeSearch) || Boolean(activeStatus) || Boolean(activeRole);

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-zinc-200/80 bg-zinc-50/80 p-3 lg:flex-row lg:items-center lg:justify-between">
      <form onSubmit={handleSubmit} className="flex flex-1 items-center gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
          <Input
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="Cari nomor tiket (CC-...) atau kata kunci catatan audit..."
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
          aria-label="Filter Status Tujuan"
          value={activeStatus}
          onChange={(e) => updateParams({ status: e.target.value || null })}
          className="h-9 rounded-md border border-zinc-200 bg-white px-2.5 text-xs text-zinc-800 focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/20"
        >
          <option value="">Semua Status Baru</option>
          {STATUSES.map((st) => (
            <option key={st} value={st}>
              {REPORT_STATUS_CONFIG[st].label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter Peran Aktor"
          value={activeRole}
          onChange={(e) => updateParams({ role: e.target.value || null })}
          className="h-9 rounded-md border border-zinc-200 bg-white px-2.5 text-xs text-zinc-800 focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/20"
        >
          <option value="">Semua Peran Aktor</option>
          {ROLES.map((role) => (
            <option key={role} value={role}>
              {ROLE_BADGE_CONFIG[role].label} ({role})
            </option>
          ))}
        </select>

        {hasFilters && (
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
  );
}
