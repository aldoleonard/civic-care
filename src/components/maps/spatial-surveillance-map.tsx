"use client";

import * as React from "react";
import Link from "next/link";
import L from "leaflet";
import {
  Circle,
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Tooltip,
} from "react-leaflet";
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

export type SpatialMapViewMode = "pin" | "heatmap";

export interface SpatialSurveillanceMapProps {
  reports: SpatialMapRecord[];
  viewMode?: SpatialMapViewMode;
  detailBasePath?: string | null;
  heightClass?: string;
}

interface HeatClusterZone {
  districtId: string;
  districtName: string;
  lat: number;
  lng: number;
  total: number;
  activeCount: number;
  urgentCount: number;
  intensity: "LOW" | "MEDIUM" | "HIGH";
}

const HEAT_STYLE: Record<
  HeatClusterZone["intensity"],
  { color: string; outerRadius: number; innerRadius: number }
> = {
  LOW: { color: "#1B614B", outerRadius: 1650, innerRadius: 720 },
  MEDIUM: { color: "#D97706", outerRadius: 2150, innerRadius: 960 },
  HIGH: { color: "#DC2626", outerRadius: 2700, innerRadius: 1220 },
};

export default function SpatialSurveillanceMap({
  reports,
  viewMode = "pin",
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

  const heatZones = React.useMemo<HeatClusterZone[]>(() => {
    const grouped = new Map<
      string,
      {
        districtId: string;
        districtName: string;
        latSum: number;
        lngSum: number;
        total: number;
        activeCount: number;
        urgentCount: number;
      }
    >();

    for (const r of reports) {
      const existing = grouped.get(r.districtId) ?? {
        districtId: r.districtId,
        districtName: r.districtName,
        latSum: 0,
        lngSum: 0,
        total: 0,
        activeCount: 0,
        urgentCount: 0,
      };
      existing.latSum += r.latitude;
      existing.lngSum += r.longitude;
      existing.total += 1;
      if (
        r.status === "SUBMITTED" ||
        r.status === "VERIFIED" ||
        r.status === "IN_PROGRESS"
      ) {
        existing.activeCount += 1;
        if (r.priority === "CRITICAL" || r.priority === "HIGH") {
          existing.urgentCount += 1;
        }
      }
      grouped.set(r.districtId, existing);
    }

    return Array.from(grouped.values()).map((g) => {
      const intensity: HeatClusterZone["intensity"] =
        g.total >= 4 || g.urgentCount >= 2
          ? "HIGH"
          : g.total >= 2 || g.urgentCount >= 1
            ? "MEDIUM"
            : "LOW";
      return {
        districtId: g.districtId,
        districtName: g.districtName,
        lat: g.latSum / g.total,
        lng: g.lngSum / g.total,
        total: g.total,
        activeCount: g.activeCount,
        urgentCount: g.urgentCount,
        intensity,
      };
    });
  }, [reports]);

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

        {viewMode === "heatmap"
          ? heatZones.map((zone) => {
              const style = HEAT_STYLE[zone.intensity];
              return (
                <React.Fragment key={zone.districtId}>
                  <Circle
                    center={[zone.lat, zone.lng]}
                    radius={style.outerRadius}
                    pathOptions={{
                      stroke: false,
                      fillColor: style.color,
                      fillOpacity: 0.16,
                    }}
                  />
                  <Circle
                    center={[zone.lat, zone.lng]}
                    radius={style.innerRadius}
                    pathOptions={{
                      color: style.color,
                      weight: 1.5,
                      fillColor: style.color,
                      fillOpacity: 0.36,
                    }}
                  >
                    <Tooltip
                      direction="top"
                      offset={[0, -6]}
                      opacity={1}
                      className="civic-map-tooltip"
                    >
                      <div className="min-w-[176px] space-y-1.5 font-sans">
                        <div className="flex items-center gap-2">
                          <svg
                            width="8"
                            height="8"
                            viewBox="0 0 8 8"
                            aria-hidden="true"
                            className="h-2 w-2 shrink-0"
                          >
                            <circle cx="4" cy="4" r="4" fill={style.color} />
                          </svg>
                          <p className="max-w-none font-sans text-sm font-semibold leading-snug text-[#18201D]">
                            {zone.districtName}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 text-xs tabular-nums text-[#4A5550]">
                          <strong className="font-semibold text-[#18201D]">
                            {zone.total} laporan
                          </strong>
                          <span aria-hidden="true" className="text-[#9AA8A1]">
                            ·
                          </span>
                          <span>{zone.activeCount} aktif</span>
                          {zone.urgentCount > 0 && (
                            <>
                              <span aria-hidden="true" className="text-[#9AA8A1]">
                                ·
                              </span>
                              <span className="font-semibold text-[#B91C1C]">
                                {zone.urgentCount} darurat/tinggi
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </Tooltip>
                  </Circle>
                </React.Fragment>
              );
            })
          : reports.map((report) => {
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
