import type {
  ReportStatus,
  Role,
  PriorityLevel,
  BlogStatus,
  AuditEntityType,
  CategoryDomain,
} from "@prisma/client";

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
    isPulsing: false,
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

export const PRIORITY_LEVEL_CONFIG: Record<
  PriorityLevel,
  { label: string; badgeClass: string }
> = {
  LOW: {
    label: "Rendah",
    badgeClass: "bg-zinc-50 text-zinc-600 border-zinc-200",
  },
  MEDIUM: {
    label: "Sedang",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
  },
  HIGH: {
    label: "Tinggi",
    badgeClass: "bg-orange-50 text-orange-800 border-orange-200",
  },
  CRITICAL: {
    label: "Darurat",
    badgeClass: "bg-red-50 text-red-700 border-red-300 font-semibold",
  },
};

export const BLOG_STATUS_CONFIG: Record<
  BlogStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  DRAFT: {
    label: "Draf",
    badgeClass: "bg-zinc-100 text-zinc-700 border-zinc-300",
    dotClass: "bg-zinc-500",
  },
  PUBLISHED: {
    label: "Terbit",
    badgeClass: "bg-teal-50 text-teal-800 border-teal-200",
    dotClass: "bg-teal-600",
  },
  ARCHIVED: {
    label: "Diarsipkan",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    dotClass: "bg-amber-600",
  },
};

export const CATEGORY_DOMAIN_CONFIG: Record<
  CategoryDomain,
  { label: string; filterLabel: string; badgeClass: string }
> = {
  INFRASTRUCTURE: {
    label: "Infrastruktur",
    filterLabel: "Infrastruktur Publik",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-300",
  },
  HEALTH_SANITATION: {
    label: "Kesehatan & Sanitasi",
    filterLabel: "Penyakit & Sanitasi",
    badgeClass: "bg-teal-50 text-teal-800 border-teal-200",
  },
};

export const AUDIT_ENTITY_CONFIG: Record<
  AuditEntityType,
  { label: string; badgeClass: string }
> = {
  REPORT: {
    label: "Tiket & Proyek",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
  },
  BLOG_POST: {
    label: "Buletin Blog",
    badgeClass: "bg-teal-50 text-teal-800 border-teal-200",
  },
  MASTER_DATA: {
    label: "Data Master",
    badgeClass: "bg-zinc-100 text-zinc-700 border-zinc-300",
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
    workspaceLabel: "Operasi Lapangan",
  },
  ADMIN: {
    label: "Admin",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    workspaceLabel: "Kabupaten Cirebon",
  },
};

export function getAuditStateDisplay(state: string): {
  label: string;
  shortLabel: string;
  badgeClass: string;
  dotClass: string;
} {
  if (state in REPORT_STATUS_CONFIG) {
    const cfg = REPORT_STATUS_CONFIG[state as ReportStatus];
    return {
      label: cfg.label,
      shortLabel: cfg.shortLabel,
      badgeClass: cfg.badgeClass,
      dotClass: cfg.dotClass,
    };
  }
  if (state in BLOG_STATUS_CONFIG) {
    const cfg = BLOG_STATUS_CONFIG[state as BlogStatus];
    return {
      label: cfg.label,
      shortLabel: cfg.label,
      badgeClass: cfg.badgeClass,
      dotClass: cfg.dotClass,
    };
  }
  return {
    label: state,
    shortLabel: state,
    badgeClass: "bg-zinc-100 text-zinc-700 border-zinc-300",
    dotClass: "bg-zinc-500",
  };
}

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
