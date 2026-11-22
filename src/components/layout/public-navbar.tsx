"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Role } from "@prisma/client";
import { Menu } from "lucide-react";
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
  { label: "Layanan", href: "/#cakupan-layanan" },
  { label: "Alur Kerja", href: "/#alur-penanganan" },
  { label: "Bukti Foto", href: "/#tentang" },
  { label: "Peta", href: "/#peta-pantauan" },
  { label: "Buletin", href: "/blog" },
];

export function PublicNavbar({ user }: PublicNavbarProps) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);

  const dashboardHref = user ? getRoleHomeDashboard(user.role) : "/login";

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#D8D6CC] bg-white">
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[#14362B] focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:outline-none focus:ring-2 focus:ring-[#1B614B]"
      >
        Lewati ke konten utama
      </a>

      <div className="mx-auto flex h-20 max-w-[1280px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="shrink-0 rounded-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]"
        >
          <CivicCareLogo size="md" />
        </Link>

        <nav
          aria-label="Navigasi Publik"
          className="hidden items-center gap-7 lg:flex xl:gap-9"
        >
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/blog" && pathname.startsWith("/blog");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex min-h-11 items-center whitespace-nowrap text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]",
                  active
                    ? "font-semibold text-[#14362B] underline decoration-[#1B614B] decoration-2 underline-offset-8"
                    : "text-[#4A5550] hover:text-[#18201D]"
                )}
              >
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-5 lg:flex">
          <Link
            href="/#lacak-tiket"
            className="inline-flex min-h-11 items-center whitespace-nowrap text-base font-semibold text-[#18201D] transition-colors hover:text-[#1B614B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]"
          >
            Cek Tiket
          </Link>

          {user ? (
            <Link href={dashboardHref} className="shrink-0">
              <Button variant="pine" size="default" className="px-6 text-base">
                <span>Dashboard</span>
              </Button>
            </Link>
          ) : (
            <Link href="/login" className="shrink-0">
              <Button variant="pine" size="default" className="px-6 text-base">
                <span>Masuk</span>
              </Button>
            </Link>
          )}
        </div>

        <div className="flex items-center gap-3 lg:hidden">
          <Link href={dashboardHref} className="hidden sm:inline-flex">
            <Button variant="pine" size="default" className="px-5">
              <span>{user ? "Dashboard" : "Masuk"}</span>
            </Button>
          </Link>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="default"
                aria-label="Buka menu navigasi"
                className="min-h-11 px-4"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
                <span>Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-[300px] border-l border-[#D8D6CC] bg-white p-6"
            >
              <SheetHeader className="border-b border-[#D8D6CC] pb-4 text-left">
                <SheetTitle>
                  <CivicCareLogo size="sm" />
                </SheetTitle>
              </SheetHeader>

              <div className="mt-6 flex flex-col gap-1.5">
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="flex min-h-12 items-center rounded-[10px] px-4 text-base font-semibold text-[#18201D] hover:bg-[#F5F4EE]"
                  >
                    <span>{item.label}</span>
                  </Link>
                ))}

                <Link
                  href="/#lacak-tiket"
                  onClick={() => setOpen(false)}
                  className="flex min-h-12 items-center rounded-[10px] px-4 text-base font-semibold text-[#18201D] hover:bg-[#F5F4EE]"
                >
                  <span>Cek Tiket</span>
                </Link>

                <div className="mt-5 border-t border-[#D8D6CC] pt-5">
                  <Link
                    href={dashboardHref}
                    onClick={() => setOpen(false)}
                    className="block"
                  >
                    <Button variant="pine" size="lg" className="w-full">
                      <span>{user ? "Dashboard" : "Masuk"}</span>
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
