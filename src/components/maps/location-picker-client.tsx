"use client";

import * as React from "react";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";

interface LocationPickerClientProps {
  latitude: number;
  longitude: number;
  onSelect: (lat: number, lng: number) => void;
}

const PICKER_PIN_ICON = L.divIcon({
  html: `
    <div style="width:28px;height:36px;display:flex;align-items:center;justify-content:center;">
      <svg width="28" height="36" viewBox="0 0 28 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M14 1C6.8203 1 1 6.8203 1 14C1 22.75 14 35 14 35C14 35 27 22.75 27 14C27 6.8203 21.1797 1 14 1Z" fill="#2563eb" stroke="#ffffff" stroke-width="2" />
        <circle cx="14" cy="14" r="4.5" fill="#ffffff" />
      </svg>
    </div>
  `,
  className: "civiccare-status-pin",
  iconSize: [28, 36],
  iconAnchor: [14, 36],
});

function MapClickHandler({
  onSelect,
}: {
  onSelect: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(e) {
      onSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function LocationPickerClient({
  latitude,
  longitude,
  onSelect,
}: LocationPickerClientProps) {
  return (
    <div className="relative h-[270px] w-full overflow-hidden rounded-md border border-zinc-200">
      <MapContainer
        center={[latitude, longitude]}
        zoom={14}
        className="z-0 h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapClickHandler onSelect={onSelect} />
        <Marker
          position={[latitude, longitude]}
          icon={PICKER_PIN_ICON}
          draggable
          eventHandlers={{
            dragend: (e) => {
              const marker = e.target as L.Marker;
              const pos = marker.getLatLng();
              onSelect(pos.lat, pos.lng);
            },
          }}
        />
      </MapContainer>
    </div>
  );
}
