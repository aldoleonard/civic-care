"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { Crosshair, MapPin } from "lucide-react";
import { formatCoordinates } from "@/lib/status-config";

const LocationPickerClient = dynamic(() => import("./location-picker-client"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[270px] w-full flex-col items-center justify-center rounded-md border border-zinc-200 bg-zinc-100/80">
      <MapPin className="mb-2 h-5 w-5 animate-pulse text-zinc-400" />
      <p className="font-mono text-xs text-zinc-500">
        Memuat peta interaktif pemilih koordinat...
      </p>
    </div>
  ),
});

export interface LocationPickerMapProps {
  latitude: number;
  longitude: number;
  onChange: (lat: number, lng: number) => void;
}

export function LocationPickerMap({
  latitude,
  longitude,
  onChange,
}: LocationPickerMapProps) {
  const [locating, setLocating] = React.useState(false);

  const handleUseGps = () => {
    if (!("geolocation" in navigator)) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange(pos.coords.latitude, pos.coords.longitude);
        setLocating(false);
      },
      () => {
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <div className="space-y-2.5">
      <LocationPickerClient
        latitude={latitude}
        longitude={longitude}
        onSelect={onChange}
      />

      <div className="flex items-center justify-between gap-2 rounded-md border border-zinc-200/80 bg-zinc-50/80 px-3 py-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-blue-600" />
          <span className="truncate font-mono text-xs tabular-nums text-zinc-700">
            {formatCoordinates(latitude, longitude)}
          </span>
        </div>

        <button
          type="button"
          onClick={handleUseGps}
          disabled={locating}
          className="inline-flex shrink-0 items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100/80 disabled:opacity-50"
        >
          <Crosshair className="h-3 w-3 text-blue-600" />
          <span>{locating ? "Mencari..." : "GPS Saya"}</span>
        </button>
      </div>
    </div>
  );
}
