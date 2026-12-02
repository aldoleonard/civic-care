"use client";

import * as React from "react";
import Link from "next/link";
import type { Role } from "@prisma/client";
import {
  ChevronDown,
  ExternalLink,
  LogOut,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ROLE_BADGE_CONFIG } from "@/lib/status-meta";
import { logoutAction } from "@/actions/auth-actions";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { NotificationBell } from "@/components/layout/notification-bell";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

export interface BreadcrumbEntry {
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
  breadcrumbs: BreadcrumbEntry[];
  headerAction?: React.ReactNode;
  children: React.ReactNode;
}

function formatShortName(rawName: string): string {
  return rawName.replace(/\s*\([^)]*\)\s*/g, "").trim() || rawName;
}

function getInitials(name: string): string {
  const parts = formatShortName(name).split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CC";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function TopbarUserMenu({
  user,
}: {
  user: DashboardShellProps["user"];
}) {
  const [open, setOpen] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);
  const roleCfg = ROLE_BADGE_CONFIG[user.role];
  const displayName = formatShortName(user.name);

  React.useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Menu akun ${displayName}`}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "inline-flex h-10 items-center gap-2 rounded-full border bg-white p-1 pr-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B] sm:gap-2.5 sm:pr-3",
          open
            ? "border-[#1B614B] bg-[#FAFBF9]"
            : "border-[#DCE4DF] hover:border-[#C5D6CC] hover:bg-[#FAFBF9]"
        )}
      >
        <Avatar className="h-8 w-8 shrink-0">
          <AvatarFallback className="bg-[#1B614B] text-[12px] font-semibold leading-none tracking-[-0.02em] text-white">
            {getInitials(user.name)}
          </AvatarFallback>
        </Avatar>
        <span className="hidden max-w-[140px] truncate text-sm font-semibold leading-none text-[#18201D] sm:inline">
          {displayName}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "h-4 w-4 shrink-0 text-[#6B7671] transition-transform duration-150",
            open && "rotate-180 text-[#1B614B]"
          )}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="squircle-md absolute right-0 top-[calc(100%+8px)] z-50 w-64 border border-[#DCE4DF] bg-white p-2 shadow-[0_14px_36px_-6px_rgba(14,38,30,0.16)]"
        >
          <div className="border-b border-[#EEF2EF] px-3 py-2.5">
            <p className="truncate text-sm font-bold text-[#18201D]">
              {displayName}
            </p>
            <p className="mt-0.5 truncate text-xs text-[#4A5550]">
              {user.email}
            </p>
            <div className="mt-2 flex items-center gap-2 text-sm font-semibold leading-none text-[#1B614B]">
              <svg
                width="8"
                height="8"
                viewBox="0 0 8 8"
                aria-hidden="true"
                className="h-2 w-2 shrink-0 text-[#1B614B]"
              >
                <circle cx="4" cy="4" r="4" fill="currentColor" />
              </svg>
              <span>{roleCfg.label}</span>
            </div>
          </div>

          <div className="mt-1.5 space-y-1">
            <Link
              href="/settings/profile"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="squircle-sm flex w-full items-center gap-2.5 px-3 py-2 text-sm font-medium text-[#18201D] transition-colors hover:bg-[#F4F7F5]"
            >
              <Settings
                className="h-4 w-4 text-[#6B7671]"
                aria-hidden="true"
              />
              <span>Pengaturan Akun</span>
            </Link>

            <Link
              href="/settings/security"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="squircle-sm flex w-full items-center gap-2.5 px-3 py-2 text-sm font-medium text-[#18201D] transition-colors hover:bg-[#F4F7F5]"
            >
              <ShieldCheck
                className="h-4 w-4 text-[#6B7671]"
                aria-hidden="true"
              />
              <span>Keamanan &amp; 2FA</span>
            </Link>

            <Link
              href="/"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="squircle-sm flex w-full items-center gap-2.5 px-3 py-2 text-sm font-medium text-[#18201D] transition-colors hover:bg-[#F4F7F5]"
            >
              <ExternalLink
                className="h-4 w-4 text-[#6B7671]"
                aria-hidden="true"
              />
              <span>Beranda Publik</span>
            </Link>

            <form action={logoutAction}>
              <button
                type="submit"
                role="menuitem"
                className="squircle-sm flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm font-semibold text-[#B91C1C] transition-colors hover:bg-[#FEF2F2]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Keluar dari Akun</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export function DashboardShell({
  user,
  breadcrumbs,
  headerAction,
  children,
}: DashboardShellProps) {
  const currentCrumb = breadcrumbs[breadcrumbs.length - 1];

  return (
    <SidebarProvider>
      <AppSidebar user={user} />

      {/* Pure White Open Editorial Canvas (Full-Width Responsive Inside SidebarInset) */}
      <SidebarInset className="min-w-0 bg-white">
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[#DCE4DF] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 flex-1 items-center">
            <SidebarTrigger className="-ml-2 h-9 w-9 shrink-0 rounded-full text-[#4A5550] hover:bg-[#F4F7F5] hover:text-[#18201D] focus-visible:ring-2 focus-visible:ring-[#1B614B]" />
            <Separator
              orientation="vertical"
              className="ml-1.5 mr-4 h-5 shrink-0 bg-[#DCE4DF]"
            />

            {/* Mobile Portrait: Single Clean Truncated Title (Zero Wrapping Collision) */}
            {currentCrumb && (
              <p
                className={cn(
                  "truncate text-sm font-semibold text-[#18201D] sm:hidden",
                  currentCrumb.mono && "font-mono text-xs tabular-nums"
                )}
              >
                {currentCrumb.label}
              </p>
            )}

            {/* Tablet & Desktop: Full Non-Wrapping Breadcrumb Trail */}
            <Breadcrumb className="hidden min-w-0 sm:block">
              <BreadcrumbList className="flex-nowrap whitespace-nowrap text-sm">
                {breadcrumbs.map((crumb, index) => {
                  const isLast = index === breadcrumbs.length - 1;
                  return (
                    <React.Fragment key={`${crumb.label}-${index}`}>
                      {index > 0 && <BreadcrumbSeparator />}
                      <BreadcrumbItem className="min-w-0">
                        {crumb.href && !isLast ? (
                          <BreadcrumbLink
                            asChild
                            className="text-[#4A5550] hover:text-[#1B614B]"
                          >
                            <Link href={crumb.href}>{crumb.label}</Link>
                          </BreadcrumbLink>
                        ) : (
                          <BreadcrumbPage
                            className={cn(
                              "truncate font-semibold text-[#18201D]",
                              crumb.mono && "font-mono text-sm tabular-nums"
                            )}
                          >
                            {crumb.label}
                          </BreadcrumbPage>
                        )}
                      </BreadcrumbItem>
                    </React.Fragment>
                  );
                })}
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            {headerAction}
            <NotificationBell />
            <TopbarUserMenu user={user} />
          </div>
        </header>

        <main
          id="konten-utama"
          className="w-full flex-1 px-4 pb-[calc(2rem+env(safe-area-inset-bottom,0px))] pt-5 sm:px-6 sm:py-6 lg:px-8 lg:py-6"
        >
          <div className="mx-auto w-full max-w-[1360px] space-y-6">{children}</div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
