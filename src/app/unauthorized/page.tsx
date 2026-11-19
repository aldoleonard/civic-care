import Link from "next/link";
import { ShieldOff, ArrowLeft, Home } from "lucide-react";
import { auth } from "@/auth";
import { getRoleHomeDashboard } from "@/auth.config";
import { Navbar } from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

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
    <div className="min-h-screen bg-slate-50">
      <Navbar user={user} />

      <main className="mx-auto flex max-w-xl flex-col justify-center px-4 py-20 sm:px-6">
        <Card className="border-rose-200 shadow-md">
          <CardHeader className="items-center text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
              <ShieldOff className="h-7 w-7" />
            </div>
            <Badge variant="destructive" className="mb-2 font-mono">
              HTTP 403 • FORBIDDEN ACCESS
            </Badge>
            <CardTitle className="text-2xl font-bold text-slate-900">
              Akses Ditolak (RBAC Policy)
            </CardTitle>
            <CardDescription className="text-sm text-slate-600">
              Peran akun Anda saat ini{" "}
              {user ? (
                <span className="font-mono font-semibold text-slate-900">
                  ({user.role})
                </span>
              ) : null}{" "}
              tidak memiliki izin otorisasi untuk mengakses halaman atau modul
              tersebut.
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link href={validDashboardHref}>
              <Button variant="primary" className="w-full sm:w-auto">
                <ArrowLeft className="h-4 w-4" />
                <span>
                  {user
                    ? `Kembali ke Dashboard ${user.role}`
                    : "Kembali ke Halaman Login"}
                </span>
              </Button>
            </Link>

            <Link href="/">
              <Button variant="outline" className="w-full sm:w-auto">
                <Home className="h-4 w-4" />
                <span>Peta Publik</span>
              </Button>
            </Link>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
