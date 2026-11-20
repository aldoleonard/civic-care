"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Role } from "@prisma/client";
import {
  Menu,
  MapPin,
  BookOpen,
  LogIn,
  LayoutDashboard,
  Search,
  ListChecks,
  FilePlus2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getRoleHomeDashboard } from "@/auth.config";
import { CivicCareLogo } from "@/components/layout/civiccare-logo";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export interface PublicNavbarUser {
  id: string;
  name: string;
  role: Role;
}

export interface PublicNavbarProps {
  user?: PublicNavbarUser | null;
}

const NAV_LINKS = [
  { label: "Cara Lapor", href: "/#cara-lapor", icon: ListChecks },
  { label: "Lacak Tiket", href: "/#lacak-tiket", icon: Search },
  { label: "Peta Pantauan", href: "/#peta-pantauan", icon: MapPin },
  { label: "Buletin & Edukasi", href: "/blog", icon: BookOpen },
];

export function PublicNavbar({ user }: PublicNavbarProps) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);

  const dashboardHref = user ? getRoleHomeDashboard(user.role) : "/login";
  const reportHref =
    user?.role === "WARGA" || user?.role === "ADMIN"
      ? "/warga/lapor"
      : "/login";

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-200/90 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/90">
      <div className="mx-auto flex h-20 max-w-[1380px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Co-Branded Kabupaten Cirebon + CivicCare Logo */}
        <Link
          href="/"
          className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D6E5E]"
        >
          <CivicCareLogo size="md" />
        </Link>

        {/* Desktop Navigation (Readable 15px-16px for all ages) */}
        <nav
          aria-label="Navigasi Publik"
          className="hidden items-center gap-1.5 lg:flex"
        >
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/blog" && pathname.startsWith("/blog");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[15px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D6E5E]",
                  active
                    ? "bg-emerald-50 text-[#0D6E5E]"
                    : "text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950"
                )}
              >
                <Icon className="h-4 w-4 text-[#0D6E5E]" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Desktop Right CTAs (Capsule Pills) */}
        <div className="hidden items-center gap-2.5 md:flex">
          <Link href={reportHref}>
            <Button variant="outline" size="default">
              <FilePlus2 className="h-4 w-4 text-[#0D6E5E]" />
              <span>Buat Laporan</span>
            </Button>
          </Link>

          {user ? (
            <Link href={dashboardHref}>
              <Button variant="primary" size="default">
                <LayoutDashboard className="h-4 w-4" />
                <span>Dashboard ({user.role})</span>
              </Button>
            </Link>
          ) : (
            <Link href="/login">
              <Button variant="default" size="default">
                <LogIn className="h-4 w-4" />
                <span>Masuk / Demo</span>
              </Button>
            </Link>
          )}
        </div>

        {/* Mobile Sheet Drawer Trigger */}
        <div className="md:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                aria-label="Buka menu navigasi"
                className="h-11 w-11"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] bg-white p-6">
              <SheetHeader className="border-b border-zinc-200 pb-4 text-left">
                <SheetTitle>
                  <CivicCareLogo size="sm" showSubtitle={false} />
                </SheetTitle>
              </SheetHeader>

              <div className="mt-6 flex flex-col gap-2">
                {NAV_LINKS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="flex min-h-12 items-center gap-3 rounded-xl px-3.5 text-base font-semibold text-zinc-800 hover:bg-zinc-100 hover:text-zinc-950"
                    >
                      <Icon className="h-5 w-5 text-[#0D6E5E]" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}

                <div className="mt-4 space-y-2.5 border-t border-zinc-200 pt-5">
                  <Link
                    href={reportHref}
                    onClick={() => setOpen(false)}
                    className="block"
                  >
                    <Button variant="outline" size="lg" className="w-full">
                      <FilePlus2 className="h-4 w-4 text-[#0D6E5E]" />
                      <span>Buat Laporan Baru</span>
                    </Button>
                  </Link>

                  <Link
                    href={dashboardHref}
                    onClick={() => setOpen(false)}
                    className="block"
                  >
                    <Button variant="primary" size="lg" className="w-full">
                      {user ? (
                        <>
                          <LayoutDashboard className="h-4 w-4" />
                          <span>Dashboard ({user.role})</span>
                        </>
                      ) : (
                        <>
                          <LogIn className="h-4 w-4" />
                          <span>Masuk / 1-Click Demo</span>
                        </>
                      )}
                    </Button>
                  </Link>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
