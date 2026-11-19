import Link from "next/link";
import type { Role } from "@prisma/client";
import {
  ShieldCheck,
  MapPin,
  LogOut,
  LayoutDashboard,
  ClipboardList,
  BarChart3,
  UserCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { logoutAction } from "@/actions/auth-actions";
import { getRoleHomeDashboard } from "@/auth.config";

export interface NavbarProps {
  user?: {
    id: string;
    name: string;
    email: string;
    role: Role;
  } | null;
}

function getRoleBadgeConfig(role: Role): {
  label: string;
  variant: "warga" | "petugas" | "admin";
} {
  switch (role) {
    case "ADMIN":
      return {
        label: "ADMIN • COMMAND CENTER",
        variant: "admin",
      };
    case "PETUGAS":
      return {
        label: "PETUGAS • FIELD OFFICER",
        variant: "petugas",
      };
    case "WARGA":
    default:
      return {
        label: "WARGA • PELAPOR",
        variant: "warga",
      };
  }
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

export function Navbar({ user }: NavbarProps) {
  const roleBadge = user ? getRoleBadgeConfig(user.role) : null;
  const homeDashboard = user ? getRoleHomeDashboard(user.role) : "/login";

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Brand Logo & Primary Navigation */}
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-slate-900 transition-opacity hover:opacity-90"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white shadow-sm">
              <ShieldCheck className="h-5 w-5 text-blue-400" />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-bold tracking-tight text-slate-900">
                CivicCare
              </span>
              <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-slate-500">
                Spatial Command Platform
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <MapPin className="h-4 w-4 text-blue-600" />
              Peta Publik
            </Link>

            {user?.role === "WARGA" && (
              <Link
                href="/warga/dashboard"
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <LayoutDashboard className="h-4 w-4 text-emerald-600" />
                Dashboard Warga
              </Link>
            )}

            {(user?.role === "PETUGAS" || user?.role === "ADMIN") && (
              <Link
                href="/petugas/queue"
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <ClipboardList className="h-4 w-4 text-amber-600" />
                Antrean Petugas
              </Link>
            )}

            {user?.role === "ADMIN" && (
              <Link
                href="/admin/dashboard"
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <BarChart3 className="h-4 w-4 text-indigo-600" />
                Admin Command Center
              </Link>
            )}
          </nav>
        </div>

        {/* Right: User Identity, Role Badge & Logout Action */}
        <div className="flex items-center gap-3">
          {user && roleBadge ? (
            <>
              <div className="hidden items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-1.5 sm:flex">
                <Avatar className="h-8 w-8">
                  <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col text-left">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-900">
                      {user.name}
                    </span>
                    <Badge variant={roleBadge.variant} className="text-[10px]">
                      {roleBadge.label}
                    </Badge>
                  </div>
                  <span className="font-mono text-[11px] text-slate-500">
                    {user.email}
                  </span>
                </div>
              </div>

              <Badge
                variant={roleBadge.variant}
                className="text-[10px] sm:hidden"
              >
                {user.role}
              </Badge>

              <form action={logoutAction}>
                <Button
                  type="submit"
                  variant="outline"
                  size="sm"
                  className="border-slate-300 text-slate-700 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Keluar</span>
                </Button>
              </form>
            </>
          ) : (
            <Link href={homeDashboard}>
              <Button variant="primary" size="sm">
                <UserCheck className="h-4 w-4" />
                <span>Masuk / Demo Akses</span>
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
