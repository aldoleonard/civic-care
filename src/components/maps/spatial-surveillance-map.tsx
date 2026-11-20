"use client";

import * as React from "react";
import Link from "next/link";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import type { CategoryDomain, PriorityLevel, ReportStatus } from "@prisma/client";
import "leaflet/dist/leaflet.css";
import {
  KABUPATEN_CIREBON_CENTER,
  KABUPATEN_CIREBON_DEFAULT_ZOOM,
  createStatusPinIcon,
} from "@/components/maps/map-icons";
import {
  REPORT_STATUS_CONFIG,
  PRIORITY_LEVEL_CONFIG,
  CATEGORY_DOMAIN_CONFIG,
} from "@/lib/status-meta";

/**
 * Privacy-Safe Spatial Map Record.
 * Reporter PII (reporterId, name, email, phone) is STRICTLY excluded.
 */
export interface SpatialMapRecord {
  id: string;
  ticketNumber: string;
  title: string;
  status: ReportStatus;
  priority: PriorityLevel;
  latitude: number;
  longitude: number;
  evidenceImageUrl: string;
  categoryId: string;
  categoryName: string;
  categoryDomain: CategoryDomain;
  districtId: string;
  districtName: string;
  districtCode: string;
}

export interface SpatialSurveillanceMapProps {
  reports: SpatialMapRecord[];
  detailBasePath?: string | null;
  heightClass?: string;
}

export default function SpatialSurveillanceMap({
  reports,
  detailBasePath = null,
  heightClass = "h-[320px] sm:h-[400px] lg:h-[480px]",
}: SpatialSurveillanceMapProps) {
  const iconMap = React.useMemo<Record<ReportStatus, L.DivIcon>>(
    () => ({
      SUBMITTED: createStatusPinIcon("SUBMITTED"),
      VERIFIED: createStatusPinIcon("VERIFIED"),
      IN_PROGRESS: createStatusPinIcon("IN_PROGRESS"),
      RESOLVED: createStatusPinIcon("RESOLVED"),
      REJECTED: createStatusPinIcon("REJECTED"),
    }),
    []
  );

  return (
    <div
      className={`relative w-full overflow-hidden rounded-lg border border-zinc-200 ${heightClass}`}
    >
      <MapContainer
        center={KABUPATEN_CIREBON_CENTER}
        zoom={KABUPATEN_CIREBON_DEFAULT_ZOOM}
        scrollWheelZoom={false}
        className="z-0 h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {reports.map((report) => {
          const statusCfg = REPORT_STATUS_CONFIG[report.status];
          const priorityCfg = PRIORITY_LEVEL_CONFIG[report.priority];
          const domainCfg = CATEGORY_DOMAIN_CONFIG[report.categoryDomain];

          return (
            <Marker
              key={report.id}
              position={[report.latitude, report.longitude]}
              icon={iconMap[report.status]}
            >
              <Popup maxWidth={276} minWidth={252}>
                <div className="w-[248px] space-y-2 font-sans">
                  <div className="flex items-center justify-between gap-2 border-b border-zinc-100 pb-1.5">
                    <span className="font-mono text-[11px] font-semibold tabular-nums text-zinc-500">
                      {report.ticketNumber}
                    </span>
                    <span
                      className={`inline-flex rounded-full border px-2 py-0 text-[10px] font-medium ${priorityCfg.badgeClass}`}
                    >
                      {priorityCfg.label}
                    </span>
                  </div>

                  {/* Thumbnail preview */}
                  <div className="overflow-hidden rounded-md border border-zinc-200 bg-zinc-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={report.evidenceImageUrl}
                      alt={report.title}
                      className="h-24 w-full object-cover"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${statusCfg.badgeClass}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${statusCfg.dotClass}`}
                        />
                        {statusCfg.label}
                      </span>
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium ${domainCfg.badgeClass}`}
                      >
                        {domainCfg.label}
                      </span>
                    </div>
                    <p className="line-clamp-2 text-xs font-semibold leading-snug text-zinc-950">
                      {report.title}
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      {report.categoryName} • {report.districtName}
                    </p>
                  </div>

                  {detailBasePath && (
                    <div className="border-t border-zinc-100 pt-2">
                      <Link
                        href={`${detailBasePath}/${report.id}`}
                        className="inline-flex min-h-9 w-full items-center justify-center rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-zinc-800"
                      >
                        Lihat Detail Proyek →
                      </Link>
                    </div>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
