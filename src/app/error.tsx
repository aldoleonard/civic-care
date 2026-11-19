"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCcw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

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
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 py-16">
      <Card className="w-full max-w-md border-rose-200">
        <CardHeader className="items-center text-center">
          <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-md border border-rose-200 bg-rose-50 text-rose-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <CardTitle className="text-base">
            Terjadi Gangguan pada Halaman Ini
          </CardTitle>
          <CardDescription>
            Sistem mengalami kendala saat memuat data. Pastikan layanan database
            PostgreSQL berjalan normal lalu coba muat ulang.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error.digest && (
            <div className="rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 text-center font-mono text-[11px] text-zinc-500">
              Error Digest: {error.digest}
            </div>
          )}

          <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button variant="primary" size="sm" onClick={() => reset()}>
              <RefreshCcw className="h-3.5 w-3.5" />
              <span>Coba Muat Ulang</span>
            </Button>
            <Link href="/">
              <Button variant="outline" size="sm" className="w-full sm:w-auto">
                <Home className="h-3.5 w-3.5" />
                <span>Kembali ke Beranda</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
