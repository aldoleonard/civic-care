"use client";

import * as React from "react";
import Link from "next/link";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import type { ReportStatus } from "@prisma/client";
import "leaflet/dist/leaflet.css";
import type { SpatialSurveillancePoint } from "@/lib/analytics";
import { REPORT_STATUS_CONFIG } from "@/lib/status-config";

export interface SpatialMapClientProps {
  reports: SpatialSurveillancePoint[];
  detailBasePath: string;
  heightClass?: string;
}

function createPinIcon(status: ReportStatus): L.DivIcon {
  const { hex, isPulsing } = REPORT_STATUS_CONFIG[status];
  const pulse = isPulsing
    ? `<span style="position:absolute;bottom:2px;left:50%;transform:translateX(-50%);width:18px;height:18px;border-radius:9999px;background:${hex};opacity:0.3;" class="animate-ping"></span>`
    : "";

  const html = `
    <div style="position:relative;width:28px;height:36px;display:flex;align-items:center;justify-content:center;">
      ${pulse}
      <svg width="28" height="36" viewBox="0 0 28 36" fill="none" xmlns="http://www.w3.org/2000/svg" style="position:relative;z-index:2;">
        <path d="M14 1C6.8203 1 1 6.8203 1 14C1 22.75 14 35 14 35C14 35 27 22.75 27 14C27 6.8203 21.1797 1 14 1Z" fill="${hex}" stroke="#ffffff" stroke-width="2" />
        <circle cx="14" cy="14" r="4.5" fill="#ffffff" />
      </svg>
    </div>
  `;

  return L.divIcon({
    html,
    className: "civiccare-status-pin",
    iconSize: [28, 36],
    iconAnchor: [14, 36],
    popupAnchor: [0, -34],
  });
}

const DEFAULT_CENTER: [number, number] = [-6.1865, 106.8283];

export default function SpatialMapClient({
  reports,
  detailBasePath,
  heightClass = "h-[410px]",
}: SpatialMapClientProps) {
  const iconMap = React.useMemo<Record<ReportStatus, L.DivIcon>>(
    () => ({
      SUBMITTED: createPinIcon("SUBMITTED"),
      VERIFIED: createPinIcon("VERIFIED"),
      IN_PROGRESS: createPinIcon("IN_PROGRESS"),
      RESOLVED: createPinIcon("RESOLVED"),
      REJECTED: createPinIcon("REJECTED"),
    }),
    []
  );

  const center = React.useMemo<[number, number]>(() => {
    if (reports.length === 0) return DEFAULT_CENTER;
    const sumLat = reports.reduce((acc, r) => acc + r.latitude, 0);
    const sumLng = reports.reduce((acc, r) => acc + r.longitude, 0);
    return [sumLat / reports.length, sumLng / reports.length];
  }, [reports]);

  return (
    <div
      className={`relative w-full overflow-hidden rounded-md border border-zinc-200/80 ${heightClass}`}
    >
      <MapContainer
        center={center}
        zoom={12}
        scrollWheelZoom={false}
        className="z-0 h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {reports.map((report) => {
          const statusCfg = REPORT_STATUS_CONFIG[report.status];
          return (
            <Marker
              key={report.id}
              position={[report.latitude, report.longitude]}
              icon={iconMap[report.status]}
            >
              <Popup maxWidth={270} minWidth={250}>
                <div className="w-[244px] font-sans">
                  <div className="flex items-center justify-between gap-2 border-b border-zinc-100 pb-2">
                    <span className="font-mono text-[11px] font-semibold tabular-nums text-zinc-500">
                      {report.ticketNumber}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${statusCfg.badgeClass}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${statusCfg.dotClass}`}
                      />
                      {statusCfg.shortLabel}
                    </span>
                  </div>

                  <div className="space-y-1 py-2">
                    <p className="line-clamp-2 text-xs font-semibold leading-snug text-zinc-950">
                      {report.title}
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      {report.categoryName} • {report.districtName}
                    </p>
                  </div>

                  <div className="border-t border-zinc-100 pt-2">
                    <Link
                      href={`${detailBasePath}/${report.id}`}
                      className="inline-flex w-full items-center justify-center rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-zinc-800"
                    >
                      Lihat Detail Laporan →
                    </Link>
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
