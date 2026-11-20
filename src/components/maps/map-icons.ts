"use client";

import L from "leaflet";
import type { ReportStatus } from "@prisma/client";
import { REPORT_STATUS_CONFIG } from "@/lib/status-meta";

export const KABUPATEN_CIREBON_CENTER: [number, number] = [-6.7400, 108.5100];
export const KABUPATEN_CIREBON_DEFAULT_ZOOM = 11;
export const KABUPATEN_CIREBON_FLY_TO_ZOOM = 14;

export function createStatusPinIcon(status: ReportStatus): L.DivIcon {
  const { hex } = REPORT_STATUS_CONFIG[status];

  const html = `
    <div style="width:28px;height:36px;display:flex;align-items:center;justify-content:center;">
      <svg width="28" height="36" viewBox="0 0 28 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M14 1C6.8203 1 1 6.8203 1 14C1 22.75 14 35 14 35C14 35 27 22.75 27 14C27 6.8203 21.1797 1 14 1Z" fill="${hex}" stroke="#ffffff" stroke-width="2" />
        <circle cx="14" cy="14" r="4.5" fill="#ffffff" />
      </svg>
    </div>
  `;

  return L.divIcon({
    html,
    className: "civiccare-status-pin",
    iconSize: [28, 36],
    iconAnchor: [14, 36],
    popupAnchor: [0, -34],
  });
}

export function createPickerPinIcon(): L.DivIcon {
  const html = `
    <div style="width:28px;height:36px;display:flex;align-items:center;justify-content:center;">
      <svg width="28" height="36" viewBox="0 0 28 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M14 1C6.8203 1 1 6.8203 1 14C1 22.75 14 35 14 35C14 35 27 22.75 27 14C27 6.8203 21.1797 1 14 1Z" fill="#0f766e" stroke="#ffffff" stroke-width="2" />
        <circle cx="14" cy="14" r="4.5" fill="#ffffff" />
      </svg>
    </div>
  `;

  return L.divIcon({
    html,
    className: "civiccare-status-pin",
    iconSize: [28, 36],
    iconAnchor: [14, 36],
  });
}
