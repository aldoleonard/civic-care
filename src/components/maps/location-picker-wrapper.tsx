"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { Crosshair, MapPin } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

const LocationPickerLeafletMap = dynamic(
  () => import("./location-picker-map"),
  {
    ssr: false,
    loading: () => (
      <div className="relative h-[320px] w-full overflow-hidden rounded-lg border border-zinc-200 sm:h-[360px]">
        <Skeleton className="h-full w-full rounded-none" />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-zinc-500">
          <MapPin className="h-5 w-5 text-zinc-400" />
          <span className="font-mono text-xs">
            Memuat peta Kabupaten Cirebon...
          </span>
        </div>
      </div>
    ),
  }
);

export interface LocationPickerWrapperProps {
  latitude: number;
  longitude: number;
  flyToTrigger?: number;
  onChange: (lat: number, lng: number, shouldFly?: boolean) => void;
}

export function LocationPickerWrapper({
  latitude,
  longitude,
  flyToTrigger = 0,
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
      <LocationPickerLeafletMap
        latitude={latitude}
        longitude={longitude}
        flyToTrigger={flyToTrigger}
        onSelect={(lat, lng) => onChange(lat, lng, false)}
      />

      {/* Crisp Monospace Coordinate Bar */}
      <div className="flex flex-col gap-2 rounded-md border border-zinc-200/80 bg-zinc-100/70 p-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs tabular-nums text-zinc-700">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-teal-700" />
            <span className="text-zinc-500">LAT:</span>
            <strong className="font-semibold text-zinc-950">
              {latitude.toFixed(6)}
            </strong>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="text-zinc-500">LNG:</span>
            <strong className="font-semibold text-zinc-950">
              {longitude.toFixed(6)}
            </strong>
          </span>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={locating}
          onClick={handleUseMyLocation}
          className="min-h-10 shrink-0 sm:min-h-8"
        >
          <Crosshair className="h-3.5 w-3.5 text-teal-700" />
          <span>{locating ? "Mendeteksi GPS..." : "Gunakan Lokasi Saya (GPS)"}</span>
        </Button>
      </div>

      {gpsError && (
        <p className="text-xs font-medium text-amber-700">{gpsError}</p>
      )}
    </div>
  );
}
