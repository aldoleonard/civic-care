import type { ReportStatus, Role } from "@prisma/client";

export interface StatusTokenConfig {
  label: string;
  shortLabel: string;
  badgeClass: string;
  dotClass: string;
  hex: string;
  isPulsing: boolean;
}

export const REPORT_STATUS_CONFIG: Record<ReportStatus, StatusTokenConfig> = {
  SUBMITTED: {
    label: "Menunggu Verifikasi",
    shortLabel: "Menunggu",
    badgeClass: "bg-zinc-100 text-zinc-700 border-zinc-300",
    dotClass: "bg-zinc-500",
    hex: "#71717a",
    isPulsing: false,
  },
  VERIFIED: {
    label: "Terverifikasi",
    shortLabel: "Terverifikasi",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
    dotClass: "bg-sky-600",
    hex: "#0284c7",
    isPulsing: false,
  },
  IN_PROGRESS: {
    label: "Sedang Ditangani",
    shortLabel: "Ditangani",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    dotClass: "bg-amber-600",
    hex: "#d97706",
    isPulsing: true,
  },
  RESOLVED: {
    label: "Selesai Ditangani",
    shortLabel: "Selesai",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dotClass: "bg-emerald-600",
    hex: "#059669",
    isPulsing: false,
  },
  REJECTED: {
    label: "Ditolak",
    shortLabel: "Ditolak",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
    dotClass: "bg-rose-600",
    hex: "#e11d48",
    isPulsing: false,
  },
};

export const ROLE_BADGE_CONFIG: Record<
  Role,
  { label: string; badgeClass: string; workspaceLabel: string }
> = {
  WARGA: {
    label: "Warga",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    workspaceLabel: "Portal Pelaporan Warga",
  },
  PETUGAS: {
    label: "Petugas",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    workspaceLabel: "Field Officer Dispatch",
  },
  ADMIN: {
    label: "Admin",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    workspaceLabel: "Surveillance Command",
  },
};

export function formatDateTimeWIB(dateInput: Date | string | null): string {
  if (!dateInput) return "—";
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "—";

  const formatted = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  }).format(date);

  return `${formatted.replace(".", ":")} WIB`;
}

export function formatCoordinates(lat: number, lng: number): string {
  return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
}
