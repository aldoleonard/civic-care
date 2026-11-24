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
import { REPORT_STATUS_CONFIG, PRIORITY_LEVEL_CONFIG } from "@/lib/status-meta";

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
  heightClass = "h-[380px] sm:h-[460px] lg:h-[520px]",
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
    <div className={`relative w-full overflow-hidden ${heightClass}`}>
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

          return (
            <Marker
              key={report.id}
              position={[report.latitude, report.longitude]}
              icon={iconMap[report.status]}
            >
              <Popup maxWidth={276} minWidth={272}>
                <div className="w-[272px] overflow-hidden bg-white font-sans">
                  {/* Edge-to-Edge Full-Bleed Top Photo */}
                  <div className="relative h-36 w-full bg-[#F4F7F5]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={report.evidenceImageUrl}
                      alt={report.title}
                      width={272}
                      height={144}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  {/* Clean Structured Content */}
                  <div className="space-y-2.5 p-4">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#18201D]">
                        <span
                          className="inline-block h-2 w-2 shrink-0 aspect-square rounded-full"
                          style={{ backgroundColor: statusCfg.hex }}
                        />
                        {statusCfg.label}
                      </span>
                      <span className="font-mono font-medium tabular-nums text-[#4A5550]">
                        {report.ticketNumber}
                      </span>
                    </div>

                    <p className="!m-0 line-clamp-2 font-display text-[15px] font-bold leading-[1.35] text-[#18201D]">
                      {report.title}
                    </p>

                    <div className="flex items-center justify-between gap-2 border-t border-[#DCE4DF] pt-2.5 text-xs text-[#4A5550]">
                      <span className="truncate font-medium text-[#14362B]">
                        {report.districtName}
                      </span>
                      <span className="shrink-0 font-medium">
                        Prioritas {priorityCfg.label}
                      </span>
                    </div>

                    {detailBasePath && (
                      <div className="pt-1">
                        <Link
                          href={`${detailBasePath}/${report.id}`}
                          className="inline-flex min-h-10 w-full items-center justify-center rounded-full bg-[#1B614B] px-4 py-2 text-xs font-semibold !text-white transition-colors hover:bg-[#144B3A]"
                        >
                          Lihat Detail Laporan
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
