"use client";

import * as React from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import type { ReportStatus } from "@prisma/client";
import "leaflet/dist/leaflet.css";
import { createStatusPinIcon } from "@/components/maps/map-icons";
import { formatCoordinates } from "@/lib/status-meta";

export interface ReportDetailMapClientProps {
  latitude: number;
  longitude: number;
  status: ReportStatus;
  ticketNumber: string;
  title: string;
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
    <div className="relative h-[240px] w-full overflow-hidden rounded-lg border border-zinc-200">
      <MapContainer
        center={[latitude, longitude]}
        zoom={15}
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
