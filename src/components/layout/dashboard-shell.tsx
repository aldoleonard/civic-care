"use client";

import * as React from "react";
import Link from "next/link";
import type { Role } from "@prisma/client";
import { cn } from "@/lib/utils";
import { AppSidebar } from "@/components/layout/app-sidebar";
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

export function DashboardShell({
  user,
  breadcrumbs,
  headerAction,
  children,
}: DashboardShellProps) {
  return (
    <SidebarProvider>
      <AppSidebar user={user} />

      <SidebarInset className="min-w-0 bg-[#F4F6F3]">
        {/* Sticky 64px Top Header */}
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-zinc-200/90 bg-white/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-white/90 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <SidebarTrigger className="h-10 w-10 text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950" />
            <Separator orientation="vertical" className="h-5 bg-zinc-200" />

            <Breadcrumb className="min-w-0">
              <BreadcrumbList className="flex-nowrap overflow-hidden text-sm">
                {breadcrumbs.map((crumb, index) => {
                  const isLast = index === breadcrumbs.length - 1;
                  return (
                    <React.Fragment key={`${crumb.label}-${index}`}>
                      {index > 0 && <BreadcrumbSeparator />}
                      <BreadcrumbItem className="min-w-0">
                        {crumb.href && !isLast ? (
                          <BreadcrumbLink asChild className="truncate text-zinc-500 hover:text-zinc-950">
                            <Link href={crumb.href}>{crumb.label}</Link>
                          </BreadcrumbLink>
                        ) : (
                          <BreadcrumbPage
                            className={cn(
                              "truncate font-medium text-zinc-950",
                              crumb.mono &&
                                "font-mono text-xs tabular-nums sm:text-sm"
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

          {headerAction && (
            <div className="flex shrink-0 items-center gap-2">
              {headerAction}
            </div>
          )}
        </header>

        {/* Responsive Fluid Main Canvas (Full-Width Flush with Sidebar & Topbar) */}
        <main className="w-full flex-1 p-4 sm:p-6 lg:px-8 lg:py-6">
          <div className="w-full space-y-6">{children}</div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
