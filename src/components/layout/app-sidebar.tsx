"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Role } from "@prisma/client";
import {
  ShieldCheck,
  LayoutDashboard,
  FilePlus2,
  BookOpen,
  Map,
  ClipboardList,
  BarChart3,
  Newspaper,
  Tags,
  MapPinned,
  ScrollText,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ROLE_BADGE_CONFIG } from "@/lib/status-config";
import { logoutAction } from "@/actions/auth-actions";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
} from "@/components/ui/sidebar";

export interface AppSidebarUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

interface SidebarNavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  matchExact?: boolean;
}

interface SidebarNavGroup {
  label: string;
  items: SidebarNavItem[];
}

function getSidebarGroups(role: Role): SidebarNavGroup[] {
  if (role === "WARGA") {
    return [
      {
        label: "Portal Warga",
        items: [
          {
            label: "Ringkasan",
            href: "/warga/dashboard",
            icon: LayoutDashboard,
          },
          {
            label: "Buat Laporan",
            href: "/warga/lapor",
            icon: FilePlus2,
          },
        ],
      },
      {
        label: "Informasi Publik",
        items: [
          {
            label: "Buletin & Edukasi",
            href: "/blog",
            icon: BookOpen,
          },
          {
            label: "Peta Publik",
            href: "/",
            icon: Map,
            matchExact: true,
          },
        ],
      },
    ];
  }

  if (role === "PETUGAS") {
    return [
      {
        label: "Operasi Lapangan",
        items: [
          {
            label: "Antrean Work Order",
            href: "/petugas/queue",
            icon: ClipboardList,
          },
        ],
      },
      {
        label: "Informasi Publik",
        items: [
          {
            label: "Buletin & Edukasi",
            href: "/blog",
            icon: BookOpen,
          },
          {
            label: "Peta Publik",
            href: "/",
            icon: Map,
            matchExact: true,
          },
        ],
      },
    ];
  }

  return [
    {
      label: "Surveilans & Operasi",
      items: [
        {
          label: "Surveillance Dashboard",
          href: "/admin/dashboard",
          icon: BarChart3,
        },
        {
          label: "Antrean Petugas",
          href: "/petugas/queue",
          icon: ClipboardList,
        },
      ],
    },
    {
      label: "Publikasi & Data Master",
      items: [
        {
          label: "Kelola Blog",
          href: "/admin/blog",
          icon: Newspaper,
        },
        {
          label: "Master Kategori",
          href: "/admin/master/categories",
          icon: Tags,
        },
        {
          label: "Master Wilayah",
          href: "/admin/master/districts",
          icon: MapPinned,
        },
      ],
    },
    {
      label: "Keamanan Sistem",
      items: [
        {
          label: "Security Audit Log",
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

export function AppSidebar({ user }: { user: AppSidebarUser }) {
  const pathname = usePathname();
  const groups = React.useMemo(() => getSidebarGroups(user.role), [user.role]);
  const roleCfg = ROLE_BADGE_CONFIG[user.role];

  function isActiveLink(item: SidebarNavItem): boolean {
    if (item.matchExact || item.href === "/") {
      return pathname === item.href;
    }
    if (item.href === "/petugas/queue") {
      return pathname.startsWith("/petugas");
    }
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  }

  return (
    <Sidebar collapsible="icon" className="border-r border-zinc-200 bg-white">
      <SidebarHeader className="h-16 justify-center border-b border-zinc-200/80 px-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              size="lg"
              tooltip="CivicCare Kabupaten Cirebon"
              className="hover:bg-zinc-100/80"
            >
              <Link href="/">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-white p-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/logo-kab-cirebon.svg"
                    alt="Lambang Kabupaten Cirebon"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="grid flex-1 text-left leading-tight">
                  <span className="truncate font-display text-base font-bold tracking-tight text-zinc-950">
                    CivicCare
                  </span>
                  <span className="truncate text-xs font-medium text-zinc-500">
                    {roleCfg.workspaceLabel}
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="px-2 py-3">
        {groups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="text-xs font-bold uppercase tracking-wider text-zinc-500">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActiveLink(item);
                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        asChild
                        isActive={active}
                        tooltip={item.label}
                        className={cn(
                          "min-h-11 rounded-xl px-3 text-[15px] transition-colors",
                          active
                            ? "bg-emerald-50 font-bold text-[#072620]"
                            : "font-medium text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950"
                        )}
                      >
                        <Link href={item.href}>
                          <Icon
                            className={cn(
                              "h-4 w-4 shrink-0",
                              active ? "text-[#0D6E5E]" : "text-zinc-500"
                            )}
                          />
                          <span>{item.label}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarSeparator className="bg-zinc-200/80" />

      <SidebarFooter className="p-2.5">
        <div className="flex items-center justify-between gap-2 group-data-[collapsible=icon]:flex-col">
          <div className="flex min-w-0 items-center gap-2.5">
            <Avatar className="h-8 w-8 shrink-0 border border-zinc-200">
              <AvatarFallback className="bg-zinc-900 text-xs font-medium text-white">
                {getInitials(user.name)}
              </AvatarFallback>
            </Avatar>
            <div className="grid min-w-0 flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
              <span className="truncate text-xs font-medium text-zinc-950">
                {user.name}
              </span>
              <div className="mt-0.5 flex items-center gap-1.5">
                <span
                  className={cn(
                    "inline-flex items-center rounded-full border px-2 py-0 text-[10px] font-medium",
                    roleCfg.badgeClass
                  )}
                >
                  {roleCfg.label}
                </span>
              </div>
            </div>
          </div>

          <form action={logoutAction}>
            <button
              type="submit"
              title="Keluar"
              aria-label="Keluar dari akun"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </form>
        </div>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
