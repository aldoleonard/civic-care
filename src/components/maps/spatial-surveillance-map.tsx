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
      className={`relative w-full overflow-hidden rounded-[10px] border border-[#D8D6CC] ${heightClass}`}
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
              <Popup maxWidth={288} minWidth={260}>
                <div className="w-[256px] space-y-2.5 font-sans">
                  <div className="flex items-center justify-between gap-2 border-b border-[#D8D6CC] pb-2">
                    <span className="font-mono text-xs font-semibold tabular-nums text-[#4A5550]">
                      {report.ticketNumber}
                    </span>
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${priorityCfg.badgeClass}`}
                    >
                      {priorityCfg.label}
                    </span>
                  </div>

                  {/* Thumbnail preview */}
                  <div className="overflow-hidden rounded-[8px] border border-[#D8D6CC] bg-[#F5F4EE]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={report.evidenceImageUrl}
                      alt={report.title}
                      width={256}
                      height={120}
                      className="h-28 w-full object-cover"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusCfg.badgeClass}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${statusCfg.dotClass}`}
                        />
                        {statusCfg.label}
                      </span>
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${domainCfg.badgeClass}`}
                      >
                        {domainCfg.label}
                      </span>
                    </div>
                    <p className="line-clamp-2 text-sm font-bold leading-snug text-[#18201D]">
                      {report.title}
                    </p>
                    <p className="text-xs text-[#4A5550]">
                      {report.categoryName} · {report.districtName}
                    </p>
                  </div>

                  {detailBasePath && (
                    <div className="border-t border-[#D8D6CC] pt-2.5">
                      <Link
                        href={`${detailBasePath}/${report.id}`}
                        className="inline-flex min-h-10 w-full items-center justify-center rounded-full bg-[#14362B] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1B614B]"
                      >
                        Lihat Detail Proyek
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
