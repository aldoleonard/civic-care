"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Role } from "@prisma/client";
import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  ClipboardList,
  FilePlus2,
  LayoutDashboard,
  Map,
  MapPinned,
  Newspaper,
  ScrollText,
  Tags,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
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
        label: "Layanan Warga",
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
            label: "Buletin & Info",
            href: "/blog",
            icon: BookOpen,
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
            label: "Antrean Laporan",
            href: "/petugas/queue",
            icon: ClipboardList,
          },
        ],
      },
      {
        label: "Informasi Publik",
        items: [
          {
            label: "Buletin & Info",
            href: "/blog",
            icon: BookOpen,
          },
        ],
      },
    ];
  }

  return [
    {
      label: "Operasi",
      items: [
        {
          label: "Ringkasan Surveilans",
          href: "/admin/dashboard",
          icon: BarChart3,
        },
        {
          label: "Antrean Laporan",
          href: "/petugas/queue",
          icon: ClipboardList,
        },
      ],
    },
    {
      label: "Konten & Master",
      items: [
        {
          label: "Kelola Buletin",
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
      label: "Akses & Keamanan",
      items: [
        {
          label: "Kelola Pengguna",
          href: "/admin/users",
          icon: Users,
        },
        {
          label: "Log Audit Keamanan",
          href: "/admin/audit-logs",
          icon: ScrollText,
        },
      ],
    },
  ];
}

export function AppSidebar({ user }: { user: AppSidebarUser }) {
  const pathname = usePathname();
  const groups = React.useMemo(() => getSidebarGroups(user.role), [user.role]);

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
    <Sidebar
      collapsible="icon"
      className="border-r border-[#DCE4DF] bg-white text-[#18201D] [&_[data-sidebar=sidebar]]:bg-white"
    >
      {/* Editorial Brand Header (Pixel-Centered in 76px Collapsed Rail) */}
      <SidebarHeader className="h-16 justify-center border-b border-[#DCE4DF] px-4 py-0 group-data-[collapsible=icon]:px-0">
        <div className="flex w-full items-center group-data-[collapsible=icon]:justify-center">
          <SidebarMenuButton
            asChild
            size="lg"
            tooltip="Civic Care Kabupaten Cirebon"
            className="squircle-md h-11 w-full px-2 hover:bg-[#F4F7F5] group-data-[collapsible=icon]:h-11 group-data-[collapsible=icon]:w-11 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
          >
            <Link
              href="/"
              className="flex items-center gap-3 group-data-[collapsible=icon]:gap-0"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/logo-kab-cirebon.svg"
                  alt="Lambang Kabupaten Cirebon"
                  className="h-8 w-8 object-contain"
                />
              </div>
              <div className="grid min-w-0 flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate font-brand text-[18px] font-bold tracking-[-0.02em] text-[#0E261E]">
                  Civic Care
                </span>
                <span className="truncate text-xs font-medium text-[#4A5550]">
                  Kabupaten Cirebon
                </span>
              </div>
            </Link>
          </SidebarMenuButton>
        </div>
      </SidebarHeader>

      {/* Pure Navigation Groups (Subtle Architectural Surface + Elevated White Active Pill) */}
      <SidebarContent className="px-3.5 py-5 group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:py-4">
        {groups.map((group, groupIdx) => (
          <SidebarGroup
            key={group.label}
            className={cn(
              "p-0",
              groupIdx > 0 &&
                "mt-5 border-t border-[#E6ECE8] pt-5 group-data-[collapsible=icon]:mt-3.5 group-data-[collapsible=icon]:pt-3.5"
            )}
          >
            <SidebarGroupLabel className="mb-2 h-auto px-3 py-0 text-xs font-semibold text-[#6B7671] group-data-[collapsible=icon]:hidden">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActiveLink(item);
                  return (
                    <SidebarMenuItem
                      key={item.href}
                      className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center"
                    >
                      <SidebarMenuButton
                        asChild
                        isActive={active}
                        tooltip={item.label}
                        className={cn(
                          "squircle-md h-11 px-3 text-sm transition-colors group-data-[collapsible=icon]:h-11 group-data-[collapsible=icon]:w-11 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0",
                          active
                            ? "!bg-[#E7EFEA] !font-semibold !text-[#14362B] hover:!bg-[#E7EFEA]"
                            : "font-medium text-[#4A5550] hover:bg-[#F4F7F5] hover:text-[#18201D]"
                        )}
                      >
                        <Link
                          href={item.href}
                          className="flex w-full items-center gap-3 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0"
                        >
                          <Icon
                            className={cn(
                              "h-[18px] w-[18px] shrink-0",
                              active ? "text-[#1B614B]" : "text-[#6B7671]"
                            )}
                          />
                          <span className="truncate group-data-[collapsible=icon]:hidden">
                            {item.label}
                          </span>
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

      {/* Calm Public Portal Shortcut at Rail Bottom (Profile Moved to Top-Right Header Bar) */}
      <SidebarFooter className="border-t border-[#E6ECE8] p-3.5 group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:py-3">
        <SidebarMenu>
          <SidebarMenuItem className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
            <SidebarMenuButton
              asChild
              tooltip="Beranda Publik"
              className="squircle-md h-11 px-3 text-sm font-medium text-[#4A5550] hover:bg-[#F4F7F5] hover:text-[#18201D] group-data-[collapsible=icon]:h-11 group-data-[collapsible=icon]:w-11 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
            >
              <Link
                href="/"
                className="flex w-full items-center justify-between group-data-[collapsible=icon]:justify-center"
              >
                <span className="flex min-w-0 items-center gap-3 group-data-[collapsible=icon]:gap-0">
                  <Map
                    className="h-[18px] w-[18px] shrink-0 text-[#6B7671]"
                    aria-hidden="true"
                  />
                  <span className="truncate group-data-[collapsible=icon]:hidden">
                    Beranda Publik
                  </span>
                </span>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-[#8C9993] group-data-[collapsible=icon]:hidden"
                  aria-hidden="true"
                />
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
