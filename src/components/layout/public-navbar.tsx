"use client";

import * as React from "react";
import Link from "next/link";
import type { Role } from "@prisma/client";
import { ChevronRight, LogIn, Menu, Search } from "lucide-react";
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
  transparentAtTop?: boolean;
}

const NAV_LINKS = [
  { label: "Layanan", href: "/#cakupan-layanan" },
  { label: "Alur Kerja", href: "/#alur-penanganan" },
  { label: "Bukti Foto", href: "/#tentang" },
  { label: "Peta", href: "/#peta-pantauan" },
  { label: "Buletin", href: "/#buletin" },
];

export function PublicNavbar({
  user,
  transparentAtTop = false,
}: PublicNavbarProps) {
  const [open, setOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    if (!transparentAtTop) {
      setScrolled(true);
      return;
    }

    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [transparentAtTop]);

  const isTransparent = transparentAtTop && !scrolled;
  const dashboardHref = user ? getRoleHomeDashboard(user.role) : "/login";

  return (
    <header
      className={cn(
        "z-40 w-full transition-[background-color,border-color,box-shadow] duration-200 ease-out",
        transparentAtTop ? "fixed inset-x-0 top-0" : "sticky top-0",
        isTransparent
          ? "border-b border-transparent bg-transparent"
          : "border-b border-[#D8D6CC] bg-white shadow-[0_1px_12px_rgba(14,38,30,0.06)]"
      )}
    >
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[#14362B] focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:outline-none focus:ring-2 focus:ring-[#1B614B]"
      >
        Lewati ke konten utama
      </a>

      <div className="mx-auto flex h-20 max-w-[1680px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-10">
        <Link
          href="/"
          className="squircle-sm shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]"
        >
          <CivicCareLogo size="md" theme={isTransparent ? "dark" : "light"} />
        </Link>

        {/* Center Navigation Links: Crisp Zero-Flicker Drawn-Underline Hover */}
        <nav
          aria-label="Navigasi Publik"
          aria-hidden={isTransparent}
          className={cn(
            "hidden items-center gap-7 transition-opacity duration-150 ease-out lg:flex xl:gap-9",
            isTransparent
              ? "pointer-events-none opacity-0"
              : "opacity-100"
          )}
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              tabIndex={isTransparent ? -1 : 0}
              className="civic-link-underline inline-flex min-h-11 items-center whitespace-nowrap text-base font-medium text-[#4A5550] transition-colors duration-150 hover:text-[#1B614B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]"
            >
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-5 lg:flex">
          <Link
            href="/#lacak-tiket"
            className={cn(
              "civic-link-underline inline-flex min-h-11 items-center gap-2 whitespace-nowrap text-base font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]",
              isTransparent
                ? "text-[#E8ECE9] hover:text-white"
                : "text-[#14362B] hover:text-[#1B614B]"
            )}
          >
            <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Cek Tiket</span>
          </Link>

          <Link href={dashboardHref} className="shrink-0">
            <Button
              variant="default"
              size="default"
              className="px-6 text-base"
            >
              <LogIn className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{user ? "Dashboard" : "Masuk"}</span>
            </Button>
          </Link>
        </div>

        <div className="flex items-center gap-3 lg:hidden">
          <Link href={dashboardHref} className="hidden sm:inline-flex">
            <Button variant="default" size="default" className="px-5">
              <LogIn className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{user ? "Dashboard" : "Masuk"}</span>
            </Button>
          </Link>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant={isTransparent ? "outlineDark" : "outline"}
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
              className="flex h-[100dvh] w-[min(340px,88vw)] flex-col justify-between gap-0 border-l border-[#DCE4DF] bg-white p-0"
            >
              <SheetHeader className="border-b border-[#DCE4DF] px-6 py-5 text-left">
                <SheetTitle>
                  <CivicCareLogo size="sm" />
                </SheetTitle>
              </SheetHeader>

              <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">
                <nav
                  aria-label="Navigasi Seluler"
                  className="divide-y divide-[#EEF2EF]"
                >
                  {NAV_LINKS.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="flex min-h-14 items-center justify-between gap-3 px-1 text-[17px] font-semibold text-[#18201D] transition-colors active:bg-[#F4F7F5]"
                    >
                      <span>{item.label}</span>
                      <ChevronRight
                        className="h-4 w-4 shrink-0 text-[#8C9993]"
                        aria-hidden="true"
                      />
                    </Link>
                  ))}
                </nav>

                <Link
                  href="/#lacak-tiket"
                  onClick={() => setOpen(false)}
                  className="squircle-md mt-5 flex min-h-14 items-center justify-between gap-3 border border-[#DCE4DF] bg-[#F8FAF8] px-4 text-sm font-semibold text-[#14362B] transition-colors active:bg-[#E7EFEA]"
                >
                  <span className="flex items-center gap-2.5">
                    <Search
                      className="h-4 w-4 shrink-0 text-[#1B614B]"
                      aria-hidden="true"
                    />
                    <span>Cek Status Tiket</span>
                  </span>
                  <ChevronRight
                    className="h-4 w-4 shrink-0 text-[#1B614B]"
                    aria-hidden="true"
                  />
                </Link>
              </div>

              <div className="border-t border-[#DCE4DF] bg-[#FAFBF9] px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] pt-5">
                <Link
                  href={dashboardHref}
                  onClick={() => setOpen(false)}
                  className="block"
                >
                  <Button
                    variant="default"
                    size="lg"
                    className="min-h-12 w-full text-base"
                  >
                    <LogIn className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{user ? "Buka Dashboard" : "Masuk Portal"}</span>
                  </Button>
                </Link>
                <p className="mt-3 text-center text-xs text-[#6B7671]">
                  Pemerintah Kabupaten Cirebon
                </p>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
