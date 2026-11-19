"use client";

import * as React from "react";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import type { ReportStatus } from "@prisma/client";
import "leaflet/dist/leaflet.css";
import { REPORT_STATUS_CONFIG, formatCoordinates } from "@/lib/status-config";

export interface ReportDetailMapClientProps {
  latitude: number;
  longitude: number;
  status: ReportStatus;
  ticketNumber: string;
  title: string;
}

function createStatusPinIcon(status: ReportStatus): L.DivIcon {
  const { hex, isPulsing } = REPORT_STATUS_CONFIG[status];

  const pulseMarkup = isPulsing
    ? `<span style="position:absolute;bottom:2px;left:50%;transform:translateX(-50%);width:18px;height:18px;border-radius:9999px;background:${hex};opacity:0.3;" class="animate-ping"></span>`
    : "";

  const svgMarkup = `
    <div style="position:relative;width:28px;height:36px;display:flex;align-items:center;justify-content:center;">
      ${pulseMarkup}
      <svg width="28" height="36" viewBox="0 0 28 36" fill="none" xmlns="http://www.w3.org/2000/svg" style="position:relative;z-index:2;">
        <path d="M14 1C6.8203 1 1 6.8203 1 14C1 22.75 14 35 14 35C14 35 27 22.75 27 14C27 6.8203 21.1797 1 14 1Z" fill="${hex}" stroke="#ffffff" stroke-width="2" />
        <circle cx="14" cy="14" r="4.5" fill="#ffffff" />
      </svg>
    </div>
  `;

  return L.divIcon({
    html: svgMarkup,
    className: "civiccare-status-pin",
    iconSize: [28, 36],
    iconAnchor: [14, 36],
    popupAnchor: [0, -34],
  });
}

export default function ReportDetailMapClient({
  latitude,
  longitude,
  status,
  ticketNumber,
  title,
}: ReportDetailMapClientProps) {
  const pinIcon = React.useMemo(() => createStatusPinIcon(status), [status]);

  return (
    <div className="relative h-[240px] w-full overflow-hidden rounded-md border border-zinc-200/80">
      <MapContainer
        center={[latitude, longitude]}
        zoom={16}
        scrollWheelZoom={false}
        className="z-0 h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={[latitude, longitude]} icon={pinIcon}>
          <Popup maxWidth={250} minWidth={210}>
            <div className="space-y-1 font-sans">
              <p className="font-mono text-[11px] font-semibold text-zinc-500">
                {ticketNumber}
              </p>
              <p className="text-xs font-semibold leading-snug text-zinc-950">
                {title}
              </p>
              <p className="font-mono text-[11px] tabular-nums text-zinc-500">
                {formatCoordinates(latitude, longitude)}
              </p>
            </div>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
