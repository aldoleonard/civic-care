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
    <div className="squircle-lg relative h-[280px] w-full overflow-hidden bg-[#F2F6F3] ring-1 ring-[#DCE4DF]">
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
          <Popup maxWidth={260} minWidth={210}>
            <div className="space-y-1.5 p-3.5 font-sans">
              <p className="font-mono text-xs font-semibold text-[#1B614B]">
                {ticketNumber}
              </p>
              <p className="text-sm font-semibold leading-snug text-[#18201D]">
                {title}
              </p>
              <p className="font-mono text-xs tabular-nums text-[#4A5550]">
                {formatCoordinates(latitude, longitude)}
              </p>
            </div>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
