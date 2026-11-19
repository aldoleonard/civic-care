import type { Metadata } from "next";
import Link from "next/link";
import {
  ShieldCheck,
  MapPin,
  GitBranch,
  FileCheck2,
  LockKeyhole,
  ArrowLeft,
} from "lucide-react";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Login & 1-Click Recruiter Demo | CivicCare",
  description:
    "Gerbang autentikasi berbasis peran (RBAC) dan akses evaluasi instan 1-Click Demo Login untuk CivicCare.",
};

const ARCHITECTURAL_HIGHLIGHTS = [
  {
    icon: LockKeyhole,
    title: "Strict Multi-Layer RBAC",
    description:
      "Isolasi otorisasi berlapis pada Next.js Edge Middleware, Server Components, dan Server Actions untuk WARGA, PETUGAS, dan ADMIN.",
  },
  {
    icon: GitBranch,
    title: "Deterministic Finite-State Machine (FSM)",
    description:
      "Siklus tiket terkunci ketat (SUBMITTED → VERIFIED → IN_PROGRESS → RESOLVED / REJECTED) tanpa celah lompatan status ilegal.",
  },
  {
    icon: MapPin,
    title: "Geospatial Pinpoint & Surveillance",
    description:
      "Pemetaan koordinat presisi berbasis React-Leaflet & OpenStreetMap untuk pelaporan warga dan pemantauan spasial kota.",
  },
  {
    icon: FileCheck2,
    title: "Immutable Transactional Audit Log",
    description:
      "Setiap mutasi status dieksekusi secara atomik di dalam prisma.$transaction bersama pencatatan jejak audit permanen.",
  },
];

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto grid min-h-screen max-w-7xl lg:grid-cols-12">
        {/* Left Branding & Command Center Panel */}
        <div className="flex flex-col justify-between bg-slate-950 p-8 text-slate-100 lg:col-span-5 lg:p-12">
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <Link
                href="/"
                className="inline-flex items-center gap-3 text-white transition-opacity hover:opacity-90"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div>
                  <span className="block text-lg font-bold tracking-tight">
                    CivicCare
                  </span>
                  <span className="block font-mono text-[11px] uppercase tracking-widest text-slate-400">
                    Public Service &amp; Surveillance
                  </span>
                </div>
              </Link>

              <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-700 hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Beranda
              </Link>
            </div>

            {/* System Online Status Pill */}
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 font-mono text-xs font-semibold text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              SYSTEM ONLINE • SPATIAL SURVEILLANCE ACTIVE
            </div>

            <div className="space-y-3">
              <h1 className="text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl">
                Platform Pengaduan Geospasial &amp; Pusat Kendali Infrastruktur Publik
              </h1>
              <p className="text-sm leading-relaxed text-slate-400">
                Dirancang dengan standar rekayasa perangkat lunak modern untuk
                transparansi tindak lanjut laporan warga, penugasan petugas
                lapangan terukur, dan pengawasan analitik waktu nyata.
              </p>
            </div>

            {/* Architectural Highlights */}
            <div className="space-y-4 pt-2">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-400">
                PILAR ARSITEKTUR SISTEM
              </p>
              <div className="grid gap-3.5">
                {ARCHITECTURAL_HIGHLIGHTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="flex items-start gap-3.5 rounded-xl border border-slate-800/90 bg-slate-900/70 p-3.5"
                    >
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="space-y-1">
                        <h2 className="text-xs font-semibold text-white">
                          {item.title}
                        </h2>
                        <p className="text-xs leading-relaxed text-slate-400">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-slate-800/80 pt-6 font-mono text-xs text-slate-500">
            CivicCare v1.0-MVP • Next.js App Router • Prisma PostgreSQL • Auth.js v5
          </div>
        </div>

        {/* Right Form & 1-Click Recruiter Demo Panel */}
        <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-7 lg:p-14">
          <div className="mx-auto w-full max-w-xl">
            <LoginForm />
          </div>
        </div>
      </div>
    </div>
  );
}
