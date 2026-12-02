"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, Home, RefreshCcw } from "lucide-react";
import { CivicCareLogo } from "@/components/layout/civiccare-logo";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("CivicCare runtime boundary error:", error);
  }, [error]);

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
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          </div>

          <p className="font-mono text-xs font-semibold tracking-wider text-[#B91C1C]">
            GANGGUAN SISTEM
          </p>

          <h1 className="mt-2 font-display text-2xl font-bold tracking-[-0.02em] text-[#18201D] sm:text-3xl">
            Halaman Gagal Dimuat
          </h1>

          <p className="mx-auto mt-3 max-w-[42ch] text-sm leading-[1.65] text-[#4A5550] sm:text-base">
            Terjadi kendala sementara saat memproses permintaan Anda. Coba muat
            ulang halaman ini atau kembali ke beranda.
          </p>

          {error.digest && (
            <p className="mt-4 inline-block rounded-full border border-[#EEF2EF] bg-[#FAFBF9] px-3.5 py-1.5 font-mono text-xs tabular-nums text-[#6B7671]">
              Kode referensi: {error.digest}
            </p>
          )}

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button
              type="button"
              variant="default"
              onClick={() => reset()}
              className="h-11 w-full px-5 text-sm sm:w-auto"
            >
              <RefreshCcw className="h-4 w-4" aria-hidden="true" />
              <span>Coba Muat Ulang</span>
            </Button>

            <Link href="/" className="w-full sm:w-auto">
              <Button
                type="button"
                variant="outline"
                className="h-11 w-full border-[#DCE4DF] bg-white px-5 text-sm text-[#0E261E] hover:border-[#C5D6CC] hover:bg-[#E7EFEA] sm:w-auto"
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
