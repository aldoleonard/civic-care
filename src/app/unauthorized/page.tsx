import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, Home, ShieldOff } from "lucide-react";
import { auth } from "@/auth";
import { getRoleHomeDashboard } from "@/auth.config";
import { ROLE_BADGE_CONFIG } from "@/lib/status-meta";
import { CivicCareLogo } from "@/components/layout/civiccare-logo";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Akses Ditolak",
  description:
    "Halaman ini dibatasi berdasarkan peran akses akun Anda pada platform Civic Care Kabupaten Cirebon.",
};

export default async function UnauthorizedPage() {
  const session = await auth();
  const user = session?.user
    ? {
        id: session.user.id,
        name: session.user.name ?? "Pengguna Civic Care",
        email: session.user.email ?? "",
        role: session.user.role,
      }
    : null;

  const validDashboardHref = user
    ? getRoleHomeDashboard(user.role)
    : "/login";
  const roleLabel = user ? ROLE_BADGE_CONFIG[user.role].label : null;

  return (
    <div className="flex min-h-[100dvh] flex-col justify-between bg-white px-4 py-8 text-[#18201D] sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-lg justify-center">
        <Link href="/">
          <CivicCareLogo size="sm" theme="light" />
        </Link>
      </div>

      <main className="mx-auto my-auto w-full max-w-lg py-10">
        <div className="squircle-xl border border-[#DCE4DF] bg-white p-8 text-center sm:p-10">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#FEF2F2] text-[#B91C1C] ring-1 ring-[#FECACA]">
            <ShieldOff className="h-6 w-6" aria-hidden="true" />
          </div>

          <p className="font-mono text-xs font-semibold tracking-wider text-[#B91C1C]">
            HTTP 403 · AKSES DIBATASI
          </p>

          <h1 className="mt-2 font-display text-2xl font-bold tracking-[-0.02em] text-[#18201D] sm:text-3xl">
            Anda Tidak Memiliki Izin Akses
          </h1>

          <p className="mx-auto mt-3 max-w-[42ch] text-sm leading-[1.65] text-[#4A5550] sm:text-base">
            {roleLabel ? (
              <>
                Peran akun Anda saat ini (
                <strong className="font-semibold text-[#18201D]">
                  {roleLabel}
                </strong>
                ) tidak diizinkan membuka halaman atau data laporan tersebut.
              </>
            ) : (
              "Silakan masuk terlebih dahulu dengan akun yang memiliki hak akses untuk membuka halaman ini."
            )}
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href={validDashboardHref} className="w-full sm:w-auto">
              <Button variant="default" className="h-11 w-full px-5 text-sm">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>
                  {roleLabel ? `Kembali ke Portal ${roleLabel}` : "Masuk ke Akun"}
                </span>
              </Button>
            </Link>

            <Link href="/" className="w-full sm:w-auto">
              <Button
                variant="outline"
                className="h-11 w-full border-[#DCE4DF] bg-white px-5 text-sm text-[#0E261E] hover:border-[#C5D6CC] hover:bg-[#E7EFEA]"
              >
                <Home className="h-4 w-4" aria-hidden="true" />
                <span>Beranda Publik</span>
              </Button>
            </Link>
          </div>
        </div>
      </main>

      <p className="mx-auto text-center text-xs text-[#6B7671]">
        &copy; {new Date().getFullYear()} Civic Care, Pemerintah Kabupaten
        Cirebon.
      </p>
    </div>
  );
}
