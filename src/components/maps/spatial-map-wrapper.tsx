"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import type { CategoryDomain, PriorityLevel, ReportStatus } from "@prisma/client";
import { MapPin, RotateCcw } from "lucide-react";
import type { SpatialMapRecord } from "@/components/maps/spatial-surveillance-map";
import {
  REPORT_STATUS_CONFIG,
  PRIORITY_LEVEL_CONFIG,
  CATEGORY_DOMAIN_CONFIG,
} from "@/lib/status-meta";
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
import { Skeleton } from "@/components/ui/skeleton";

const SpatialSurveillanceMap = dynamic(
  () => import("./spatial-surveillance-map"),
  {
    ssr: false,
    loading: () => (
      <div className="relative h-[380px] w-full overflow-hidden rounded-[10px] border border-[#D8D6CC] sm:h-[460px] lg:h-[540px]">
        <Skeleton className="h-full w-full rounded-none" />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-[#4A5550]">
          <MapPin className="h-6 w-6 text-[#4A5550]" aria-hidden="true" />
          <span className="font-mono text-sm">
            Memuat peta surveilans Kabupaten Cirebon...
          </span>
        </div>
      </div>
    ),
  }
);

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
  heightClass = "h-[380px] sm:h-[460px] lg:h-[540px]",
}: SpatialMapWrapperProps) {
  const [domainFilter, setDomainFilter] = React.useState<"ALL" | CategoryDomain>(
    "ALL"
  );
  const [statusFilter, setStatusFilter] = React.useState<"ALL" | ReportStatus>(
    "ALL"
  );
  const [priorityFilter, setPriorityFilter] = React.useState<
    "ALL" | PriorityLevel
  >("ALL");
  const [categoryFilter, setCategoryFilter] = React.useState<string>("");
  const [districtFilter, setDistrictFilter] = React.useState<string>("");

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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Tabs
          value={domainFilter}
          onValueChange={(val) =>
            handleDomainChange(val as "ALL" | CategoryDomain)
          }
        >
          <TabsList className="overflow-x-auto">
            {DOMAIN_TABS.map((tab) => (
              <TabsTrigger key={tab.key} value={tab.key}>
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <Badge
          variant="secondary"
          className="px-4 py-1.5 font-mono text-sm font-semibold tabular-nums"
        >
          Menampilkan {filteredReports.length} dari {reports.length} titik
        </Badge>
      </div>

      <div className="flex flex-col gap-3 border-b border-[#D8D6CC] pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center">
          <Select
            value={categoryFilter || "ALL"}
            onValueChange={(val) =>
              setCategoryFilter(val === "ALL" ? "" : val)
            }
          >
            <SelectTrigger
              aria-label="Filter Kategori"
              className="w-full lg:w-[225px]"
            >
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

          <Select
            value={districtFilter || "ALL"}
            onValueChange={(val) =>
              setDistrictFilter(val === "ALL" ? "" : val)
            }
          >
            <SelectTrigger
              aria-label="Filter Kecamatan"
              className="w-full lg:w-[195px]"
            >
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
            value={statusFilter}
            onValueChange={(val) =>
              setStatusFilter(val as "ALL" | ReportStatus)
            }
          >
            <SelectTrigger
              aria-label="Filter Status"
              className="w-full lg:w-[195px]"
            >
              <SelectValue placeholder="Semua Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Semua Status</SelectItem>
              {allowedStatuses.map((st) => (
                <SelectItem key={st} value={st}>
                  {REPORT_STATUS_CONFIG[st].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={priorityFilter}
            onValueChange={(val) =>
              setPriorityFilter(val as "ALL" | PriorityLevel)
            }
          >
            <SelectTrigger
              aria-label="Filter Prioritas"
              className="w-full lg:w-[180px]"
            >
              <SelectValue placeholder="Semua Prioritas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Semua Prioritas</SelectItem>
              {ALL_PRIORITIES.map((prio) => (
                <SelectItem key={prio} value={prio}>
                  Prioritas {PRIORITY_LEVEL_CONFIG[prio].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {hasFilter && (
            <Button
              type="button"
              variant="outline"
              size="default"
              onClick={() => {
                setDomainFilter("ALL");
                setStatusFilter("ALL");
                setPriorityFilter("ALL");
                setCategoryFilter("");
                setDistrictFilter("");
              }}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset Filter</span>
            </Button>
          )}
        </div>
      </div>

      <SpatialSurveillanceMap
        reports={filteredReports}
        detailBasePath={detailBasePath}
        heightClass={heightClass}
      />

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-sm font-medium text-[#4A5550]">
        <span className="font-semibold text-[#18201D]">Keterangan Pin Peta:</span>
        {allowedStatuses.map((st) => (
          <span key={st} className="inline-flex items-center gap-2">
            <span
              className="h-3 w-3 rounded-full border border-white"
              style={{ backgroundColor: REPORT_STATUS_CONFIG[st].hex }}
            />
            {REPORT_STATUS_CONFIG[st].label}
          </span>
        ))}
      </div>
    </div>
  );
}
