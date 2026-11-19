"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import type { ReportStatus } from "@prisma/client";
import { MapPin, Copy, Check } from "lucide-react";
import { formatCoordinates } from "@/lib/status-config";

const ReportDetailMapClient = dynamic(
  () => import("./report-detail-map-client"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[240px] w-full flex-col items-center justify-center rounded-md border border-zinc-200 bg-zinc-100/80 text-center">
        <MapPin className="mb-2 h-5 w-5 animate-pulse text-zinc-400" />
        <p className="font-mono text-xs text-zinc-500">
          Memuat layer geospasial OpenStreetMap...
        </p>
      </div>
    ),
  }
);

export interface ReportDetailMapProps {
  latitude: number;
  longitude: number;
  status: ReportStatus;
  ticketNumber: string;
  title: string;
}

export function ReportDetailMap({
  latitude,
  longitude,
  status,
  ticketNumber,
  title,
}: ReportDetailMapProps) {
  const [copied, setCopied] = React.useState(false);
  const coordText = formatCoordinates(latitude, longitude);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(coordText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="space-y-2.5">
      <ReportDetailMapClient
        latitude={latitude}
        longitude={longitude}
        status={status}
        ticketNumber={ticketNumber}
        title={title}
      />

      <div className="flex items-center justify-between gap-2 rounded-md border border-zinc-200/80 bg-zinc-50/80 px-3 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-blue-600" />
          <span className="truncate font-mono text-xs tabular-nums text-zinc-700">
            {coordText}
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex shrink-0 items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-700 transition-colors hover:bg-zinc-100/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-600" />
              <span className="text-emerald-700">Tersalin</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3 text-zinc-500" />
              <span>Salin GPS</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
