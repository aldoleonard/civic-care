"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import type { ReportStatus } from "@prisma/client";
import { MapPin, Copy, Check } from "lucide-react";
import { formatCoordinates } from "@/lib/status-meta";

const ReportDetailMapClient = dynamic(
  () => import("./report-detail-map-client"),
  {
    ssr: false,
    loading: () => (
      <div className="squircle-lg flex h-[280px] w-full flex-col items-center justify-center bg-[#F2F6F3] text-center ring-1 ring-[#DCE4DF]">
        <MapPin
          className="mb-2 h-5 w-5 animate-pulse text-[#1B614B]"
          aria-hidden="true"
        />
        <p className="text-sm font-medium text-[#4A5550]">
          Memuat peta lokasi Kabupaten Cirebon...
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
    <div className="space-y-3">
      <ReportDetailMapClient
        latitude={latitude}
        longitude={longitude}
        status={status}
        ticketNumber={ticketNumber}
        title={title}
      />

      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="flex min-w-0 items-center gap-2 text-sm text-[#4A5550]">
          <MapPin
            className="h-4 w-4 shrink-0 text-[#1B614B]"
            aria-hidden="true"
          />
          <span className="truncate font-mono text-[13px] tabular-nums text-[#18201D]">
            {coordText}
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#DCE4DF] bg-white px-3.5 text-sm font-semibold text-[#18201D] transition-colors hover:border-[#1B614B] hover:text-[#1B614B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 shrink-0 text-[#1B614B]" aria-hidden="true" />
              <span className="text-[#1B614B]">Tersalin</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Salin Koordinat</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
