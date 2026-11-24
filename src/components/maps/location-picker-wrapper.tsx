"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { Crosshair, MapPin } from "lucide-react";

const LocationPickerLeafletMap = dynamic(
  () => import("./location-picker-map"),
  {
    ssr: false,
    loading: () => (
      <div className="squircle-md relative flex h-[240px] w-full flex-col items-center justify-center gap-2 bg-[#F2F6F3] text-center ring-1 ring-[#DCE4DF] sm:h-[280px]">
        <MapPin
          className="h-5 w-5 animate-pulse text-[#1B614B]"
          aria-hidden="true"
        />
        <span className="text-sm font-medium text-[#4A5550]">
          Memuat peta Kabupaten Cirebon...
        </span>
      </div>
    ),
  }
);

export interface LocationPickerWrapperProps {
  latitude: number;
  longitude: number;
  flyToTrigger?: number;
  compact?: boolean;
  onChange: (lat: number, lng: number, shouldFly?: boolean) => void;
}

export function LocationPickerWrapper({
  latitude,
  longitude,
  flyToTrigger = 0,
  compact = false,
  onChange,
}: LocationPickerWrapperProps) {
  const [locating, setLocating] = React.useState(false);
  const [gpsError, setGpsError] = React.useState<string | null>(null);

  const handleUseMyLocation = () => {
    setGpsError(null);
    if (!("geolocation" in navigator)) {
      setGpsError("Perangkat tidak mendukung layanan lokasi GPS.");
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange(pos.coords.latitude, pos.coords.longitude, true);
        setLocating(false);
      },
      () => {
        setGpsError(
          "Tidak dapat mengakses GPS. Silakan klik titik lokasi langsung di peta."
        );
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <div className="space-y-3">
      <div
        className={
          compact
            ? "squircle-md overflow-hidden ring-1 ring-[#DCE4DF] [&_.leaflet-container]:!h-[230px]"
            : "squircle-lg overflow-hidden ring-1 ring-[#DCE4DF]"
        }
      >
        <LocationPickerLeafletMap
          latitude={latitude}
          longitude={longitude}
          flyToTrigger={flyToTrigger}
          onSelect={(lat, lng) => onChange(lat, lng, false)}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5 text-sm">
        <div className="flex flex-wrap items-center gap-2 text-[#4A5550]">
          <MapPin
            className="h-4 w-4 shrink-0 text-[#1B614B]"
            aria-hidden="true"
          />
          <span className="font-mono text-[13px] font-medium tabular-nums text-[#18201D]">
            {latitude.toFixed(5)}, {longitude.toFixed(5)}
          </span>
        </div>

        <button
          type="button"
          disabled={locating}
          onClick={handleUseMyLocation}
          className="civic-link-underline-tight inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B614B] hover:text-[#144B3A] disabled:opacity-50"
        >
          <Crosshair className="h-4 w-4" aria-hidden="true" />
          <span>{locating ? "Mendeteksi GPS..." : "Gunakan Lokasi Saya"}</span>
        </button>
      </div>

      {gpsError && (
        <p className="text-sm font-medium text-[#B45309]">{gpsError}</p>
      )}
    </div>
  );
}
