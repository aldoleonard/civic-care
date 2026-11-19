import Link from "next/link";
import {
  ShieldCheck,
  MapPin,
  LockKeyhole,
  ArrowRight,
  GitBranch,
  FileCheck2,
} from "lucide-react";
import { auth } from "@/auth";
import { getRoleHomeDashboard } from "@/auth.config";
import { Navbar } from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function HomePage() {
  const session = await auth();
  const user = session?.user
    ? {
        id: session.user.id,
        name: session.user.name ?? "Pengguna CivicCare",
        email: session.user.email ?? "",
        role: session.user.role,
      }
    : null;

  const dashboardHref = user ? getRoleHomeDashboard(user.role) : "/login";

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={user} />

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-slate-950 p-8 text-white shadow-lg sm:p-12">
          <div className="max-w-3xl space-y-5">
            <Badge className="border-blue-500/40 bg-blue-500/15 font-mono text-xs text-blue-300">
              CLEAN CIVIC TECH &amp; MODERN COMMAND CENTER
            </Badge>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              CivicCare — Spatial Public Service Complaint &amp; Surveillance
              Platform
            </h1>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Platform pelaporan masalah infrastruktur publik berbasis titik
              koordinat geospasial, manajemen antrean kerja petugas lapangan
              dengan State Machine deterministik, dan pusat pengawasan eksekutif
              berbasis analitik data.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link href={dashboardHref}>
                <Button variant="primary" size="lg">
                  <span>
                    {user
                      ? `Buka Dashboard (${user.role})`
                      : "Masuk & Coba 1-Click Demo Login"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              {!user && (
                <Link href="/login">
                  <Button
                    variant="outline"
                    size="lg"
                    className="border-slate-700 bg-slate-900 text-slate-100 hover:bg-slate-800 hover:text-white"
                  >
                    <ShieldCheck className="h-4 w-4 text-blue-400" />
                    <span>Evaluasi Portofolio (Warga / Petugas / Admin)</span>
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                <MapPin className="h-5 w-5" />
              </div>
              <CardTitle className="text-base">
                Portal Warga (WARGA)
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs leading-relaxed text-slate-600">
              Pelaporan kerusakan fasilitas publik dengan pin koordinat peta
              interaktif, unggahan foto bukti tervalidasi, dan pelacakan lini
              masa tiket secara transparan.
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                <GitBranch className="h-5 w-5" />
              </div>
              <CardTitle className="text-base">
                Antrean Petugas (PETUGAS)
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs leading-relaxed text-slate-600">
              Triase laporan masuk (`SUBMITTED`), verifikasi (`VERIFIED`) atau
              penolakan wajib alasan (`REJECTED`), pengerjaan (`IN_PROGRESS`),
              dan penyelesaian (`RESOLVED`) dengan foto bukti perbaikan.
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
                <FileCheck2 className="h-5 w-5" />
              </div>
              <CardTitle className="text-base">
                Command Center (ADMIN)
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs leading-relaxed text-slate-600">
              Dashboard pengawasan KPI kota, visualisasi analitik Recharts per
              kategori &amp; wilayah, manajemen CRUD data master, dan inspeksi
              tabel `AuditLog` global.
            </CardContent>
          </Card>
        </div>

        <div className="mt-6 flex items-center justify-between rounded-xl border border-slate-200 bg-white px-5 py-4 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <LockKeyhole className="h-4 w-4 text-blue-600" />
            <span>
              Proteksi rute aktif melalui Next.js Edge Middleware &amp; Server
              Action Guards (`requireRole`).
            </span>
          </div>
          <span className="font-mono text-[11px] text-slate-400">
            Auth.js v5 JWT Session
          </span>
        </div>
      </main>
    </div>
  );
}
