import Link from "next/link";
import type { Metadata } from "next";
import { Home, LogIn, MapPinOff } from "lucide-react";
import { CivicCareLogo } from "@/components/layout/civiccare-logo";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Halaman Tidak Ditemukan",
  description:
    "Alamat yang Anda tuju tidak tersedia atau sudah dipindahkan di portal Civic Care Kabupaten Cirebon.",
};

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[100dvh] flex-col justify-between bg-white px-4 py-8 text-[#18201D] sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-lg justify-center">
        <Link href="/">
          <CivicCareLogo size="sm" theme="light" />
        </Link>
      </div>

      <main className="mx-auto my-auto w-full max-w-lg py-10">
        <div className="squircle-xl border border-[#DCE4DF] bg-white p-8 text-center sm:p-10">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#F2F7F4] text-[#1B614B] ring-1 ring-[#DCE4DF]">
            <MapPinOff className="h-6 w-6" aria-hidden="true" />
          </div>

          <p className="font-mono text-xs font-semibold tracking-wider text-[#1B614B]">
            HTTP 404 · HALAMAN TIDAK DITEMUKAN
          </p>

          <h1 className="mt-2 font-display text-2xl font-bold tracking-[-0.02em] text-[#18201D] sm:text-3xl">
            Halaman yang Anda Cari Tidak Tersedia
          </h1>

          <p className="mx-auto mt-3 max-w-[42ch] text-sm leading-[1.65] text-[#4A5550] sm:text-base">
            Tautan mungkin sudah berubah, dihapus, atau alamat URL keliru.
            Kembali ke beranda untuk memantau peta layanan Kabupaten Cirebon.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/" className="w-full sm:w-auto">
              <Button variant="default" className="h-11 w-full px-5 text-sm">
                <Home className="h-4 w-4" aria-hidden="true" />
                <span>Kembali ke Beranda</span>
              </Button>
            </Link>

            <Link href="/login" className="w-full sm:w-auto">
              <Button
                variant="outline"
                className="h-11 w-full border-[#DCE4DF] bg-white px-5 text-sm text-[#0E261E] hover:border-[#C5D6CC] hover:bg-[#E7EFEA]"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>Masuk ke Portal</span>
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
