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
    badgeClass: "bg-[#F5F4EE] text-[#4A5550] border-[#D8D6CC]",
    dotClass: "bg-[#6B7570]",
    hex: "#6B7570",
    isPulsing: false,
  },
  VERIFIED: {
    label: "Terverifikasi",
    shortLabel: "Terverifikasi",
    badgeClass: "bg-[#ECEAE2] text-[#18201D] border-[#C8C5B8]",
    dotClass: "bg-[#3B594E]",
    hex: "#3B594E",
    isPulsing: false,
  },
  IN_PROGRESS: {
    label: "Sedang Ditangani",
    shortLabel: "Ditangani",
    badgeClass: "bg-[#FDF6EE] text-[#7C4313] border-[#E3C6A4]",
    dotClass: "bg-[#B56A24]",
    hex: "#B56A24",
    isPulsing: false,
  },
  RESOLVED: {
    label: "Selesai Ditangani",
    shortLabel: "Selesai",
    badgeClass: "bg-[#E7EFEA] text-[#14362B] border-[#B7CEC3]",
    dotClass: "bg-[#1B614B]",
    hex: "#1B614B",
    isPulsing: false,
  },
  REJECTED: {
    label: "Ditolak",
    shortLabel: "Ditolak",
    badgeClass: "bg-[#FDF2F2] text-[#8B2622] border-[#F5C2C0]",
    dotClass: "bg-[#A8322D]",
    hex: "#A8322D",
    isPulsing: false,
  },
};

export const PRIORITY_LEVEL_CONFIG: Record<
  PriorityLevel,
  { label: string; badgeClass: string }
> = {
  LOW: {
    label: "Rendah",
    badgeClass: "bg-[#F5F4EE] text-[#4A5550] border-[#D8D6CC]",
  },
  MEDIUM: {
    label: "Sedang",
    badgeClass: "bg-[#ECEAE2] text-[#18201D] border-[#C8C5B8]",
  },
  HIGH: {
    label: "Tinggi",
    badgeClass: "bg-[#FDF6EE] text-[#7C4313] border-[#E3C6A4]",
  },
  CRITICAL: {
    label: "Darurat",
    badgeClass: "bg-[#FDF2F2] text-[#8B2622] border-[#F5C2C0] font-semibold",
  },
};

export const BLOG_STATUS_CONFIG: Record<
  BlogStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  DRAFT: {
    label: "Draf",
    badgeClass: "bg-[#F5F4EE] text-[#4A5550] border-[#D8D6CC]",
    dotClass: "bg-[#6B7570]",
  },
  PUBLISHED: {
    label: "Terbit",
    badgeClass: "bg-[#E7EFEA] text-[#14362B] border-[#B7CEC3]",
    dotClass: "bg-[#1B614B]",
  },
  ARCHIVED: {
    label: "Diarsipkan",
    badgeClass: "bg-[#FDF6EE] text-[#7C4313] border-[#E3C6A4]",
    dotClass: "bg-[#B56A24]",
  },
};

export const CATEGORY_DOMAIN_CONFIG: Record<
  CategoryDomain,
  { label: string; filterLabel: string; badgeClass: string }
> = {
  INFRASTRUCTURE: {
    label: "Infrastruktur",
    filterLabel: "Infrastruktur Publik",
    badgeClass: "bg-[#ECEAE2] text-[#18201D] border-[#C8C5B8]",
  },
  HEALTH_SANITATION: {
    label: "Kesehatan & Sanitasi",
    filterLabel: "Penyakit & Sanitasi",
    badgeClass: "bg-[#E7EFEA] text-[#14362B] border-[#B7CEC3]",
  },
};

export const AUDIT_ENTITY_CONFIG: Record<
  AuditEntityType,
  { label: string; badgeClass: string }
> = {
  REPORT: {
    label: "Tiket & Proyek",
    badgeClass: "bg-[#ECEAE2] text-[#18201D] border-[#C8C5B8]",
  },
  BLOG_POST: {
    label: "Buletin Blog",
    badgeClass: "bg-[#E7EFEA] text-[#14362B] border-[#B7CEC3]",
  },
  MASTER_DATA: {
    label: "Data Master",
    badgeClass: "bg-[#F5F4EE] text-[#4A5550] border-[#D8D6CC]",
  },
};

export const ROLE_BADGE_CONFIG: Record<
  Role,
  { label: string; badgeClass: string; workspaceLabel: string }
> = {
  WARGA: {
    label: "Warga",
    badgeClass: "bg-[#E7EFEA] text-[#14362B] border-[#B7CEC3]",
    workspaceLabel: "Portal Pelaporan Warga",
  },
  PETUGAS: {
    label: "Petugas",
    badgeClass: "bg-[#FDF6EE] text-[#7C4313] border-[#E3C6A4]",
    workspaceLabel: "Operasi Lapangan",
  },
  ADMIN: {
    label: "Admin",
    badgeClass: "bg-[#ECEAE2] text-[#18201D] border-[#C8C5B8]",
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
