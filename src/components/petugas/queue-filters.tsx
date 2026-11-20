"use client";

import * as React from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import type { CategoryDomain, PriorityLevel, ReportStatus } from "@prisma/client";
import { Search, X, SlidersHorizontal } from "lucide-react";
import {
  CATEGORY_DOMAIN_CONFIG,
  PRIORITY_LEVEL_CONFIG,
} from "@/lib/status-meta";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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

const PRIORITIES: PriorityLevel[] = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];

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

export function QueueFilters({
  counts,
  districts,
  categories,
  activeStatus,
  activeDomain,
  activePriority,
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
    Boolean(activeDomain) ||
    Boolean(activePriority) ||
    Boolean(activeDistrictId) ||
    Boolean(activeCategoryId) ||
    Boolean(activeSearch);

  const visibleCategories = React.useMemo(() => {
    if (!activeDomain) return categories;
    return categories.filter((c) => !c.domain || c.domain === activeDomain);
  }, [categories, activeDomain]);

  return (
    <div className="space-y-4">
      {/* Row 1: Official shadcn/ui Domain Tabs + Status Tabs */}
      <div className="flex flex-col justify-between gap-3 xl:flex-row xl:items-center">
        <Tabs
          value={activeDomain || "ALL"}
          onValueChange={(val) =>
            updateParams({
              domain: val === "ALL" ? null : val,
              categoryId: null,
            })
          }
        >
          <TabsList className="w-full justify-start overflow-x-auto sm:w-auto">
            {DOMAIN_TABS.map((tab) => (
              <TabsTrigger key={tab.key} value={tab.key}>
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <Tabs
          value={activeStatus}
          onValueChange={(val) => updateParams({ status: val })}
        >
          <TabsList className="w-full justify-start overflow-x-auto sm:w-auto">
            {STATUS_TABS.map((tab) => {
              const count = counts[tab.key];
              const isSelected = activeStatus === tab.key;
              return (
                <TabsTrigger key={tab.key} value={tab.key}>
                  <span>{tab.label}</span>
                  <Badge
                    variant={isSelected ? "lime" : "secondary"}
                    className="ml-1 px-1.5 py-0 font-mono text-[11px] tabular-nums"
                  >
                    {count}
                  </Badge>
                </TabsTrigger>
              );
            })}
          </TabsList>
        </Tabs>
      </div>

      {/* Row 2: Official shadcn/ui Search Input + Select Dropdowns */}
      <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200/80 bg-[#F4F6F3] p-3.5 xl:flex-row xl:items-center xl:justify-between">
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-1 items-center gap-2"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-zinc-400" />
            <Input
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Cari nomor tiket (CC-...) atau judul laporan..."
              className="pl-10"
            />
          </div>
          <Button type="submit" variant="primary" size="default">
            Cari
          </Button>
        </form>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 xl:flex xl:flex-wrap xl:items-center">
          <div className="hidden items-center gap-1.5 text-xs font-semibold text-zinc-600 xl:flex">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#0D6E5E]" />
            <span>Filter:</span>
          </div>

          <Select
            value={activePriority || "ALL"}
            onValueChange={(val) =>
              updateParams({ priority: val === "ALL" ? null : val })
            }
          >
            <SelectTrigger className="w-full xl:w-[175px]">
              <SelectValue placeholder="Semua Prioritas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Semua Prioritas</SelectItem>
              {PRIORITIES.map((p) => (
                <SelectItem key={p} value={p}>
                  Prioritas {PRIORITY_LEVEL_CONFIG[p].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={activeDistrictId || "ALL"}
            onValueChange={(val) =>
              updateParams({ districtId: val === "ALL" ? null : val })
            }
          >
            <SelectTrigger className="w-full xl:w-[195px]">
              <SelectValue placeholder="Semua Kecamatan" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Semua Kecamatan</SelectItem>
              {districts.map((dist) => (
                <SelectItem key={dist.id} value={dist.id}>
                  {dist.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={activeCategoryId || "ALL"}
            onValueChange={(val) =>
              updateParams({ categoryId: val === "ALL" ? null : val })
            }
          >
            <SelectTrigger className="w-full xl:w-[220px]">
              <SelectValue placeholder="Semua Kategori" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Semua Kategori</SelectItem>
              {visibleCategories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {hasActiveFilters && (
            <Button
              type="button"
              variant="outline"
              size="default"
              onClick={() => {
                setSearchValue("");
                router.push(pathname);
              }}
            >
              <X className="h-4 w-4" />
              <span>Reset</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
