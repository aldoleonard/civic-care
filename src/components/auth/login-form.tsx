"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Loader2,
  Lock,
  Mail,
  AlertCircle,
  UserCheck,
  HardHat,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import { loginSchema, type LoginInput } from "@/lib/validations/auth";
import {
  loginWithCredentials,
  loginWithDemoRole,
} from "@/actions/auth-actions";
import { CivicCareLogo } from "@/components/layout/civiccare-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ROLE_BADGE_CONFIG } from "@/lib/status-config";

type DemoRoleKey = "WARGA" | "PETUGAS" | "ADMIN";

interface DemoRoleCardConfig {
  role: DemoRoleKey;
  title: string;
  description: string;
  email: string;
  icon: React.ComponentType<{ className?: string }>;
}

const DEMO_ROLES: DemoRoleCardConfig[] = [
  {
    role: "WARGA",
    title: "Demo Warga (Pelapor)",
    description:
      "Laporkan masalah infrastruktur atau indikasi penyakit di peta Kabupaten Cirebon & pantau progres.",
    email: "warga@civiccare.id",
    icon: UserCheck,
  },
  {
    role: "PETUGAS",
    title: "Demo Petugas (Tim Lapangan)",
    description:
      "Triase prioritas, target SLA, verifikasi work order, & unggah bukti penanganan.",
    email: "petugas@civiccare.id",
    icon: HardHat,
  },
  {
    role: "ADMIN",
    title: "Demo Admin (Pusat Pantauan)",
    description:
      "Pantau analitik KPI lintas domain, kelola buletin resmi, & periksa audit log.",
    email: "admin@civiccare.id",
    icon: ShieldCheck,
  },
];

export function LoginForm() {
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [isCredentialsPending, startCredentialsTransition] =
    React.useTransition();
  const [activeDemoRole, setActiveDemoRole] =
    React.useState<DemoRoleKey | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const isAnyPending = isCredentialsPending || activeDemoRole !== null;

  const onSubmitCredentials = (values: LoginInput) => {
    setServerError(null);
    startCredentialsTransition(async () => {
      const result = await loginWithCredentials(values);
      if (result.success && result.redirectTo) {
        window.location.assign(result.redirectTo);
        return;
      }
      if (!result.success && result.error) {
        setServerError(result.error);
      }
    });
  };

  const handleDemoLogin = async (role: DemoRoleKey) => {
    setServerError(null);
    setActiveDemoRole(role);
    try {
      const result = await loginWithDemoRole(role);
      if (result.success && result.redirectTo) {
        window.location.assign(result.redirectTo);
        return;
      }
      if (!result.success && result.error) {
        setServerError(result.error);
        setActiveDemoRole(null);
      }
    } catch {
      setServerError(
        "Gagal memproses sesi login. Pastikan server aktif dan muat ulang halaman."
      );
      setActiveDemoRole(null);
    }
  };

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      {/* Left / Top Column: CivicCare Wordmark & Credentials Form */}
      <Card className="lg:col-span-6">
        <CardHeader className="space-y-3 border-b border-zinc-200/80 pb-5">
          <div className="flex items-center justify-between gap-2">
            <Link
              href="/"
              className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D6E5E]"
            >
              <CivicCareLogo size="md" />
            </Link>

            <Link
              href="/"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-4 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Beranda</span>
            </Link>
          </div>

          <div className="space-y-1.5 pt-2">
            <CardTitle className="font-display text-xl font-bold text-zinc-950 sm:text-2xl">
              Masuk ke Portal CivicCare
            </CardTitle>
            <CardDescription className="text-sm leading-relaxed text-zinc-600 sm:text-base">
              Platform Pengaduan Layanan Publik &amp; Surveilans Kesehatan —
              Kabupaten Cirebon.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="pt-5">
          {serverError && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Autentikasi Gagal</AlertTitle>
              <AlertDescription>{serverError}</AlertDescription>
            </Alert>
          )}

          <form
            onSubmit={handleSubmit(onSubmitCredentials)}
            className="space-y-4"
            noValidate
          >
            <div className="space-y-1.5">
              <Label
                htmlFor="email"
                className="text-sm font-semibold text-zinc-800"
              >
                Alamat Email
              </Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-zinc-400" />
                <Input
                  id="email"
                  type="email"
                  placeholder="warga@civiccare.id"
                  autoComplete="email"
                  disabled={isAnyPending}
                  className="h-11 pl-10"
                  {...register("email")}
                />
              </div>
              {errors.email && (
                <p className="text-xs font-medium text-rose-600">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="password"
                className="text-sm font-semibold text-zinc-800"
              >
                Kata Sandi
              </Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-zinc-400" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  disabled={isAnyPending}
                  className="h-11 pl-10"
                  {...register("password")}
                />
              </div>
              {errors.password && (
                <p className="text-xs font-medium text-rose-600">
                  {errors.password.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isAnyPending}
              className="w-full"
            >
              {isCredentialsPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Memverifikasi Sesi...</span>
                </>
              ) : (
                <span>Masuk ke Portal</span>
              )}
            </Button>
          </form>

          <p className="mt-5 border-t border-zinc-200/80 pt-4 text-xs text-zinc-500">
            Sesi dilindungi enkripsi JWT HttpOnly dan pembatasan akses RBAC
            berlapis (Middleware &amp; Server Guards).
          </p>
        </CardContent>
      </Card>

      {/* Right / Bottom Column: 1-Click Instant Demo Evaluator Card */}
      <Card className="overflow-hidden border-emerald-900/20 lg:col-span-6">
        <CardHeader className="space-y-2 border-b border-emerald-800/70 bg-[#072620] pb-5 text-white">
          <div className="flex items-center justify-between gap-2">
            <Badge className="border-transparent bg-[#D9F99D] font-mono text-xs font-bold text-[#072620] hover:bg-[#D9F99D]">
              EVALUASI CEPAT 1-CLICK
            </Badge>
            <span className="font-mono text-xs text-emerald-200">
              3 Peran RBAC
            </span>
          </div>
          <CardTitle className="font-display text-lg font-bold text-white sm:text-xl">
            Akses Demo Instan (Tanpa Ketik Password)
          </CardTitle>
          <CardDescription className="text-sm leading-relaxed text-emerald-100/85">
            Klik salah satu kartu peran di bawah untuk langsung masuk menggunakan
            akun demo resmi Kabupaten Cirebon.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-3.5 pt-5">
          {DEMO_ROLES.map((item) => {
            const Icon = item.icon;
            const isThisLoading = activeDemoRole === item.role;
            const roleBadge = ROLE_BADGE_CONFIG[item.role];

            return (
              <button
                key={item.role}
                type="button"
                disabled={isAnyPending}
                onClick={() => handleDemoLogin(item.role)}
                className="group flex min-h-[88px] w-full items-center justify-between gap-3 rounded-2xl border border-zinc-200/90 bg-white p-4 text-left transition-colors hover:border-[#0D6E5E] hover:bg-emerald-50/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D6E5E] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-[#F4F6F3] text-[#072620] transition-colors group-hover:border-[#0D6E5E] group-hover:bg-[#072620] group-hover:text-[#D9F99D]">
                    {isThisLoading ? (
                      <Loader2 className="h-5 w-5 animate-spin text-[#0D6E5E] group-hover:text-[#D9F99D]" />
                    ) : (
                      <Icon className="h-5 w-5" />
                    )}
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-base font-bold text-zinc-950">
                        {item.title}
                      </span>
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${roleBadge.badgeClass}`}
                      >
                        {item.role}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-zinc-600">
                      {item.description}
                    </p>
                    <p className="font-mono text-xs text-zinc-500">
                      {item.email}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1 rounded-full bg-zinc-100 px-3.5 py-1.5 text-xs font-bold text-[#0D6E5E] transition-colors group-hover:bg-[#0D6E5E] group-hover:text-white">
                  <span>{isThisLoading ? "Masuk..." : "Masuk"}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
