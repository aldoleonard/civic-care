import Link from "next/link";
import { ShieldOff, ArrowLeft, Home } from "lucide-react";
import { auth } from "@/auth";
import { getRoleHomeDashboard } from "@/auth.config";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function UnauthorizedPage() {
  const session = await auth();
  const user = session?.user
    ? {
        id: session.user.id,
        name: session.user.name ?? "Pengguna CivicCare",
        email: session.user.email ?? "",
        role: session.user.role,
      }
    : null;

  const validDashboardHref = user
    ? getRoleHomeDashboard(user.role)
    : "/login";

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-4 py-16 sm:px-6">
      <Card className="w-full max-w-md border-zinc-200 bg-white">
        <CardHeader className="items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-md border border-rose-200 bg-rose-50 text-rose-600">
            <ShieldOff className="h-6 w-6" />
          </div>
          <span className="mb-2 inline-flex rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-rose-700">
            HTTP 403 • AKSES DITOLAK
          </span>
          <CardTitle className="text-xl font-semibold text-zinc-950">
            Anda Tidak Memiliki Izin Akses
          </CardTitle>
          <CardDescription className="text-sm leading-relaxed text-zinc-600">
            Peran akun Anda saat ini{" "}
            {user ? (
              <span className="font-mono font-semibold text-zinc-900">
                ({user.role})
              </span>
            ) : null}{" "}
            tidak diizinkan membuka halaman atau menjalankan tindakan tersebut.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link href={validDashboardHref} className="w-full sm:w-auto">
            <Button variant="primary" className="min-h-11 w-full">
              <ArrowLeft className="h-4 w-4" />
              <span>
                {user
                  ? `Kembali ke Dashboard ${user.role}`
                  : "Masuk ke Akun"}
              </span>
            </Button>
          </Link>

          <Link href="/" className="w-full sm:w-auto">
            <Button variant="outline" className="min-h-11 w-full">
              <Home className="h-4 w-4" />
              <span>Beranda</span>
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
