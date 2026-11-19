"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import type { ReportStatus } from "@prisma/client";
import { MapPin, RotateCcw } from "lucide-react";
import type { SpatialSurveillancePoint } from "@/lib/analytics";
import { REPORT_STATUS_CONFIG } from "@/lib/status-config";

const SpatialMapClient = dynamic(() => import("./spatial-map-client"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[410px] w-full flex-col items-center justify-center rounded-md border border-zinc-200 bg-zinc-100/80 text-center">
      <MapPin className="mb-2 h-5 w-5 animate-pulse text-zinc-400" />
      <p className="font-mono text-xs text-zinc-500">
        Memuat layer peta surveillance OpenStreetMap...
      </p>
    </div>
  ),
});

export interface SpatialMapWrapperProps {
  reports: SpatialSurveillancePoint[];
  categories: Array<{ id: string; name: string }>;
  districts: Array<{ id: string; name: string }>;
  detailBasePath?: string;
  heightClass?: string;
}

const ALL_STATUSES: ReportStatus[] = [
  "SUBMITTED",
  "VERIFIED",
  "IN_PROGRESS",
  "RESOLVED",
  "REJECTED",
];

export function SpatialMapWrapper({
  reports,
  categories,
  districts,
  detailBasePath = "/petugas/laporan",
  heightClass = "h-[410px]",
}: SpatialMapWrapperProps) {
  const [statusFilter, setStatusFilter] = React.useState<"ALL" | ReportStatus>(
    "ALL"
  );
  const [categoryFilter, setCategoryFilter] = React.useState<string>("");
  const [districtFilter, setDistrictFilter] = React.useState<string>("");

  const filteredReports = React.useMemo(() => {
    return reports.filter((r) => {
      if (statusFilter !== "ALL" && r.status !== statusFilter) return false;
      if (categoryFilter && r.categoryId !== categoryFilter) return false;
      if (districtFilter && r.districtId !== districtFilter) return false;
      return true;
    });
  }, [reports, statusFilter, categoryFilter, districtFilter]);

  const hasFilter =
    statusFilter !== "ALL" || Boolean(categoryFilter) || Boolean(districtFilter);

  return (
    <div className="space-y-3">
      {/* Recessed Spatial Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-zinc-200/80 bg-zinc-50/80 p-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter Status Peta"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "ALL" | ReportStatus)
            }
            className="h-8 rounded-md border border-zinc-200 bg-white px-2 text-xs text-zinc-800 focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/20"
          >
            <option value="ALL">Semua Status ({reports.length})</option>
            {ALL_STATUSES.map((st) => (
              <option key={st} value={st}>
                {REPORT_STATUS_CONFIG[st].label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter Kategori Peta"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-8 rounded-md border border-zinc-200 bg-white px-2 text-xs text-zinc-800 focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/20"
          >
            <option value="">Semua Kategori</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter Wilayah Peta"
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            className="h-8 rounded-md border border-zinc-200 bg-white px-2 text-xs text-zinc-800 focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/20"
          >
            <option value="">Semua Wilayah</option>
            {districts.map((dist) => (
              <option key={dist.id} value={dist.id}>
                {dist.name}
              </option>
            ))}
          </select>

          {hasFilter && (
            <button
              type="button"
              onClick={() => {
                setStatusFilter("ALL");
                setCategoryFilter("");
                setDistrictFilter("");
              }}
              className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-medium text-zinc-600 hover:bg-zinc-200/60 hover:text-zinc-950"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </button>
          )}
        </div>

        <span className="font-mono text-[11px] font-medium tabular-nums text-zinc-500">
          {filteredReports.length} / {reports.length} titik aktif
        </span>
      </div>

      {/* SSR-Safe Leaflet Canvas */}
      <SpatialMapClient
        reports={filteredReports}
        detailBasePath={detailBasePath}
        heightClass={heightClass}
      />

      {/* Compact Semantic Pin Legend */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-zinc-500">
        {ALL_STATUSES.map((st) => (
          <span key={st} className="inline-flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: REPORT_STATUS_CONFIG[st].hex }}
            />
            {REPORT_STATUS_CONFIG[st].shortLabel}
          </span>
        ))}
      </div>
    </div>
  );
}
