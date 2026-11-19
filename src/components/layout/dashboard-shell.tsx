"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { Role } from "@prisma/client";
import {
  ShieldCheck,
  LayoutDashboard,
  PlusCircle,
  Map,
  Inbox,
  Wrench,
  History,
  BarChart3,
  MapPin,
  ClipboardList,
  Tags,
  Building2,
  ScrollText,
  PanelLeft,
  ChevronRight,
  LogOut,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ROLE_BADGE_CONFIG } from "@/lib/status-config";
import { logoutAction } from "@/actions/auth-actions";

export interface BreadcrumbItem {
  label: string;
  href?: string;
  mono?: boolean;
}

export interface DashboardShellProps {
  user: {
    id: string;
    name: string;
    email: string;
    role: Role;
  };
  breadcrumbs: BreadcrumbItem[];
  headerAction?: React.ReactNode;
  children: React.ReactNode;
}

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  matchPrefix?: string;
  matchStatus?: string;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

function getNavigationForRole(role: Role): NavGroup[] {
  if (role === "WARGA") {
    return [
      {
        title: "PORTAL WARGA",
        items: [
          {
            label: "Ringkasan",
            href: "/warga/dashboard",
            icon: LayoutDashboard,
          },
          {
            label: "Buat Laporan",
            href: "/warga/lapor",
            icon: PlusCircle,
          },
        ],
      },
      {
        title: "TRANSPARANSI",
        items: [
          {
            label: "Peta Publik",
            href: "/",
            icon: Map,
          },
        ],
      },
    ];
  }

  if (role === "PETUGAS") {
    return [
      {
        title: "ANTREAN TUGAS",
        items: [
          {
            label: "Semua Antrean",
            href: "/petugas/queue",
            icon: ClipboardList,
            matchPrefix: "/petugas/queue",
            matchStatus: "ALL",
          },
          {
            label: "Antrean Masuk",
            href: "/petugas/queue?status=SUBMITTED",
            icon: Inbox,
            matchPrefix: "/petugas/queue",
            matchStatus: "SUBMITTED",
          },
          {
            label: "Sedang Ditangani",
            href: "/petugas/queue?status=IN_PROGRESS",
            icon: Wrench,
            matchPrefix: "/petugas/queue",
            matchStatus: "IN_PROGRESS",
          },
          {
            label: "Riwayat Selesai",
            href: "/petugas/queue?status=RESOLVED",
            icon: History,
            matchPrefix: "/petugas/queue",
            matchStatus: "RESOLVED",
          },
        ],
      },
      {
        title: "REFERENSI",
        items: [
          {
            label: "Peta Publik",
            href: "/",
            icon: Map,
          },
        ],
      },
    ];
  }

  return [
    {
      title: "SURVEILLANCE",
      items: [
        {
          label: "Surveillance Overview",
          href: "/admin/dashboard",
          icon: BarChart3,
        },
        {
          label: "Peta Sebaran",
          href: "/admin/dashboard#surveillance-map",
          icon: MapPin,
        },
        {
          label: "Antrean Petugas",
          href: "/petugas/queue",
          icon: ClipboardList,
          matchPrefix: "/petugas",
        },
      ],
    },
    {
      title: "MANAJEMEN",
      items: [
        {
          label: "Master Kategori",
          href: "/admin/master/categories",
          icon: Tags,
        },
        {
          label: "Master Wilayah",
          href: "/admin/master/districts",
          icon: Building2,
        },
      ],
    },
    {
      title: "AKUNTABILITAS",
      items: [
        {
          label: "Audit Log",
          href: "/admin/audit-logs",
          icon: ScrollText,
        },
      ],
    },
  ];
}

function getInitials(name: string): string {
  const parts = name
    .replace(/\(.*?\)/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "CC";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function DashboardShell({
  user,
  breadcrumbs,
  headerAction,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentStatusParam = searchParams.get("status") ?? "ALL";

  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const navGroups = React.useMemo(
    () => getNavigationForRole(user.role),
    [user.role]
  );
  const roleConfig = ROLE_BADGE_CONFIG[user.role];

  React.useEffect(() => {
    setMobileOpen(false);
  }, [pathname, currentStatusParam]);

  function isItemActive(item: NavItem): boolean {
    if (item.matchStatus) {
      if (pathname !== "/petugas/queue") return false;
      if (item.matchStatus === "ALL") {
        return !searchParams.get("status") || currentStatusParam === "ALL";
      }
      return currentStatusParam === item.matchStatus;
    }

    const baseHref = item.href.split("?")[0].split("#")[0];
    if (baseHref === "/") {
      return pathname === "/";
    }
    if (item.matchPrefix) {
      return pathname.startsWith(item.matchPrefix);
    }
    return pathname === baseHref || pathname.startsWith(`${baseHref}/`);
  }

  const sidebarContent = (isCompact: boolean) => (
    <div className="flex h-full flex-col justify-between bg-white">
      <div>
        {/* Brand Header */}
        <div
          className={cn(
            "flex h-14 items-center border-b border-zinc-200/80 px-3.5",
            isCompact ? "justify-center" : "justify-between"
          )}
        >
          <Link
            href="/"
            className="flex items-center gap-2.5 overflow-hidden text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md"
          >
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-zinc-950 text-white">
              <ShieldCheck className="h-4 w-4 text-blue-400" />
            </div>
            {!isCompact && (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold tracking-tight text-zinc-950">
                  CivicCare
                </p>
                <p className="truncate text-[11px] font-medium text-zinc-500">
                  {roleConfig.workspaceLabel}
                </p>
              </div>
            )}
          </Link>
        </div>

        {/* Role-Tailored Navigation Groups */}
        <nav className="space-y-5 p-3" aria-label="Navigasi Dashboard">
          {navGroups.map((group) => (
            <div key={group.title} className="space-y-1">
              {!isCompact && (
                <p className="px-2.5 pb-1 text-[11px] font-medium tracking-wider text-zinc-400">
                  {group.title}
                </p>
              )}
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isItemActive(item);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={isCompact ? item.label : undefined}
                    className={cn(
                      "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600",
                      isCompact && "justify-center px-0",
                      active
                        ? "bg-zinc-100 font-medium text-zinc-950"
                        : "text-zinc-600 hover:bg-zinc-100/80 hover:text-zinc-950"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        active ? "text-blue-600" : "text-zinc-400"
                      )}
                    />
                    {!isCompact && <span className="truncate">{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {/* User Identity & Logout Footer */}
      <div className="border-t border-zinc-200/80 p-3">
        <div
          className={cn(
            "flex items-center gap-2.5",
            isCompact ? "flex-col justify-center" : "justify-between"
          )}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-xs font-medium text-white">
              {getInitials(user.name)}
            </div>
            {!isCompact && (
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-zinc-950">
                  {user.name}
                </p>
                <span
                  className={cn(
                    "mt-0.5 inline-flex items-center rounded-full border px-2 py-0 text-[10px] font-medium",
                    roleConfig.badgeClass
                  )}
                >
                  {roleConfig.label}
                </span>
              </div>
            )}
          </div>

          <form action={logoutAction}>
            <button
              type="submit"
              title="Keluar"
              aria-label="Keluar dari akun"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-zinc-50 text-zinc-950">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={cn(
          "hidden shrink-0 border-r border-zinc-200 bg-white transition-[width] duration-200 md:sticky md:top-0 md:block md:h-screen",
          collapsed ? "w-16" : "w-60"
        )}
      >
        {sidebarContent(collapsed)}
      </aside>

      {/* Mobile Drawer Sheet */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-zinc-950/50 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-[272px] flex-col border-r border-zinc-200 bg-white">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Tutup menu"
              className="absolute right-3 top-3.5 inline-flex h-7 w-7 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
            >
              <X className="h-4 w-4" />
            </button>
            {sidebarContent(false)}
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Sticky Header */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-zinc-200 bg-white/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-white/85 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            {/* Desktop Collapse Toggle */}
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label="Ubah ukuran sidebar"
              className="hidden h-8 w-8 items-center justify-center rounded-md text-zinc-600 transition-colors hover:bg-zinc-100/80 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 md:inline-flex"
            >
              <PanelLeft className="h-4 w-4" />
            </button>

            {/* Mobile Sheet Toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka menu navigasi"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-600 transition-colors hover:bg-zinc-100/80 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 md:hidden"
            >
              <PanelLeft className="h-4 w-4" />
            </button>

            <div className="mx-1 h-4 w-px bg-zinc-200" aria-hidden="true" />

            {/* Dynamic Breadcrumb */}
            <nav
              aria-label="Breadcrumb"
              className="flex min-w-0 items-center gap-1.5 text-sm"
            >
              {breadcrumbs.map((crumb, index) => {
                const isLast = index === breadcrumbs.length - 1;
                return (
                  <React.Fragment key={`${crumb.label}-${index}`}>
                    {index > 0 && (
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                    )}
                    {crumb.href && !isLast ? (
                      <Link
                        href={crumb.href}
                        className="truncate text-zinc-500 transition-colors hover:text-zinc-950"
                      >
                        {crumb.label}
                      </Link>
                    ) : (
                      <span
                        className={cn(
                          "truncate font-medium text-zinc-950",
                          crumb.mono && "font-mono tabular-nums text-xs sm:text-sm"
                        )}
                      >
                        {crumb.label}
                      </span>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>
          </div>

          {/* Right Header Controls */}
          <div className="flex shrink-0 items-center gap-2.5">
            <div className="hidden items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-600 sm:inline-flex">
              <span
                className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                aria-hidden="true"
              />
              <span>Surveillance Aktif</span>
            </div>
            {headerAction}
          </div>
        </header>

        {/* Main Scrollable Content Canvas */}
        <main className="flex-1 bg-zinc-50 px-4 py-5 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1440px] space-y-5">{children}</div>
        </main>
      </div>
    </div>
  );
}
