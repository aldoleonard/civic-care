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
    badgeClass: "bg-[#F4F7F5] text-[#4A5550] border-[#DCE4DF]",
    dotClass: "bg-[#64748B]",
    hex: "#64748B",
    isPulsing: false,
  },
  VERIFIED: {
    label: "Terverifikasi",
    shortLabel: "Terverifikasi",
    badgeClass: "bg-[#EFF6FF] text-[#0369A1] border-[#BAE6FD]",
    dotClass: "bg-[#0284C7]",
    hex: "#0284C7",
    isPulsing: false,
  },
  IN_PROGRESS: {
    label: "Sedang Ditangani",
    shortLabel: "Ditangani",
    badgeClass: "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]",
    dotClass: "bg-[#D97706]",
    hex: "#D97706",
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
    badgeClass: "bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]",
    dotClass: "bg-[#DC2626]",
    hex: "#DC2626",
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

const EXTRA_AUDIT_STATE_CONFIG: Record<
  string,
  { label: string; shortLabel: string; badgeClass: string; dotClass: string; hex: string }
> = {
  ACTIVE: {
    label: "Aktif",
    shortLabel: "Aktif",
    badgeClass: "bg-[#E7EFEA] text-[#14362B] border-[#B7CEC3]",
    dotClass: "bg-[#1B614B]",
    hex: "#1B614B",
  },
  INACTIVE: {
    label: "Nonaktif",
    shortLabel: "Nonaktif",
    badgeClass: "bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]",
    dotClass: "bg-[#DC2626]",
    hex: "#DC2626",
  },
  "2FA_ON": {
    label: "2FA Aktif",
    shortLabel: "2FA Aktif",
    badgeClass: "bg-[#E7EFEA] text-[#14362B] border-[#B7CEC3]",
    dotClass: "bg-[#1B614B]",
    hex: "#1B614B",
  },
  "2FA_OFF": {
    label: "2FA Nonaktif",
    shortLabel: "2FA Nonaktif",
    badgeClass: "bg-zinc-100 text-zinc-700 border-zinc-300",
    dotClass: "bg-[#64748B]",
    hex: "#64748B",
  },
  PASSWORD_UPDATED: {
    label: "Sandi Diperbarui",
    shortLabel: "Sandi Diperbarui",
    badgeClass: "bg-[#E7EFEA] text-[#14362B] border-[#B7CEC3]",
    dotClass: "bg-[#1B614B]",
    hex: "#1B614B",
  },
  PASSWORD_ROTATED: {
    label: "Sandi Diperbarui",
    shortLabel: "Sandi Diperbarui",
    badgeClass: "bg-[#E7EFEA] text-[#14362B] border-[#B7CEC3]",
    dotClass: "bg-[#1B614B]",
    hex: "#1B614B",
  },
  WARGA: {
    label: "Warga",
    shortLabel: "Warga",
    badgeClass: "bg-[#E7EFEA] text-[#14362B] border-[#B7CEC3]",
    dotClass: "bg-[#1B614B]",
    hex: "#1B614B",
  },
  PETUGAS: {
    label: "Petugas",
    shortLabel: "Petugas",
    badgeClass: "bg-[#FDF6EE] text-[#7C4313] border-[#E3C6A4]",
    dotClass: "bg-[#C48329]",
    hex: "#C48329",
  },
  ADMIN: {
    label: "Admin",
    shortLabel: "Admin",
    badgeClass: "bg-[#ECEAE2] text-[#18201D] border-[#C8C5B8]",
    dotClass: "bg-[#14362B]",
    hex: "#14362B",
  },
};

export function getAuditMasterTargetInfo(action: string): {
  label: string;
  href: string | null;
} {
  const upper = action.toUpperCase();
  if (upper.startsWith("USER_")) {
    return { label: "Pengguna", href: "/admin/users" };
  }
  if (upper.startsWith("DISTRICT_")) {
    return { label: "Wilayah", href: "/admin/master/districts" };
  }
  if (upper.startsWith("CATEGORY_")) {
    return { label: "Kategori", href: "/admin/master/categories" };
  }
  if (upper.startsWith("TOTP_")) {
    return { label: "Keamanan 2FA", href: "/settings/security" };
  }
  if (upper.startsWith("PASSWORD_") || upper.startsWith("PROFILE_")) {
    return { label: "Akun", href: "/settings/profile" };
  }
  return { label: "Pengaturan", href: null };
}

export function getAuditStateDisplay(state: string): {
  label: string;
  shortLabel: string;
  badgeClass: string;
  dotClass: string;
  hex: string;
} {
  if (state in REPORT_STATUS_CONFIG) {
    const cfg = REPORT_STATUS_CONFIG[state as ReportStatus];
    return {
      label: cfg.label,
      shortLabel: cfg.shortLabel,
      badgeClass: cfg.badgeClass,
      dotClass: cfg.dotClass,
      hex: cfg.hex,
    };
  }
  if (state in BLOG_STATUS_CONFIG) {
    const cfg = BLOG_STATUS_CONFIG[state as BlogStatus];
    const hex =
      state === "PUBLISHED"
        ? "#1B614B"
        : state === "DRAFT"
          ? "#D97706"
          : "#64748B";
    return {
      label: cfg.label,
      shortLabel: cfg.label,
      badgeClass: cfg.badgeClass,
      dotClass: cfg.dotClass,
      hex,
    };
  }
  if (state in EXTRA_AUDIT_STATE_CONFIG) {
    return EXTRA_AUDIT_STATE_CONFIG[state]!;
  }
  const readable = state
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
  return {
    label: readable,
    shortLabel: readable,
    badgeClass: "bg-zinc-100 text-zinc-700 border-zinc-300",
    dotClass: "bg-zinc-500",
    hex: "#64748B",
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
