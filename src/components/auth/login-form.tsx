"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Loader2,
  Lock,
  Mail,
  AlertCircle,
  UserCheck,
  HardHat,
  ShieldAlert,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import {
  loginSchema,
  type LoginInput,
} from "@/lib/validations/auth";
import {
  loginWithCredentials,
  loginWithDemoRole,
} from "@/actions/auth-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";

type DemoRoleKey = "WARGA" | "PETUGAS" | "ADMIN";

interface DemoRoleOption {
  role: DemoRoleKey;
  title: string;
  instantLabel: string;
  subtitle: string;
  email: string;
  badgeText: string;
  badgeVariant: "warga" | "petugas" | "admin";
  accentBorder: string;
  icon: React.ComponentType<{ className?: string }>;
}

const DEMO_ROLE_OPTIONS: DemoRoleOption[] = [
  {
    role: "WARGA",
    title: "Demo Warga (Pelapor)",
    instantLabel: "Login instan: Warga",
    subtitle: "Buat laporan titik peta & lacak timeline tiket",
    email: "warga@civiccare.id",
    badgeText: "WARGA",
    badgeVariant: "warga",
    accentBorder:
      "hover:border-emerald-400 hover:bg-emerald-50/40 focus-visible:ring-emerald-600",
    icon: UserCheck,
  },
  {
    role: "PETUGAS",
    title: "Demo Petugas (Lapangan)",
    instantLabel: "Login instan: Petugas",
    subtitle: "Verifikasi antrean, proses & unggah bukti selesai",
    email: "petugas@civiccare.id",
    badgeText: "PETUGAS",
    badgeVariant: "petugas",
    accentBorder:
      "hover:border-amber-400 hover:bg-amber-50/40 focus-visible:ring-amber-600",
    icon: HardHat,
  },
  {
    role: "ADMIN",
    title: "Demo Admin (Command Center)",
    instantLabel: "Login instan: Admin",
    subtitle: "Pantau analitik KPI, peta spasial & audit log",
    email: "admin@civiccare.id",
    badgeText: "ADMIN",
    badgeVariant: "admin",
    accentBorder:
      "hover:border-indigo-400 hover:bg-indigo-50/40 focus-visible:ring-indigo-600",
    icon: ShieldAlert,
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

  const isAnySubmitting = isCredentialsPending || activeDemoRole !== null;

  const onSubmitCredentials = (values: LoginInput) => {
    setServerError(null);
    startCredentialsTransition(async () => {
      const result = await loginWithCredentials(values);
      if (result && !result.success && result.error) {
        setServerError(result.error);
      }
    });
  };

  const handleDemoLogin = async (role: DemoRoleKey) => {
    setServerError(null);
    setActiveDemoRole(role);
    try {
      const result = await loginWithDemoRole(role);
      if (result && !result.success && result.error) {
        setServerError(result.error);
        setActiveDemoRole(null);
      }
    } catch {
      setActiveDemoRole(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Portfolio Highlight: 1-Click Instant Recruiter Demo Access */}
      <Card className="border-2 border-blue-600/20 bg-white shadow-md">
        <CardHeader className="space-y-2 border-b border-slate-100 bg-slate-50/70 pb-4">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              EVALUASI PORTOFOLIO • 1-CLICK DEMO LOGIN
            </div>
            <span className="font-mono text-[11px] font-medium text-slate-500">
              Zero-Friction RBAC Switcher
            </span>
          </div>
          <CardTitle className="text-base font-bold text-slate-900">
            Akses Instan Perekrut &amp; Penguji Sistem
          </CardTitle>
          <CardDescription className="text-xs text-slate-600">
            Klik salah satu peran di bawah ini untuk langsung masuk menggunakan
            akun demo ter-seed tanpa perlu mengetik email atau kata sandi.
          </CardDescription>
        </CardHeader>

        <CardContent className="grid gap-3 pt-4">
          {DEMO_ROLE_OPTIONS.map((option) => {
            const Icon = option.icon;
            const isThisLoading = activeDemoRole === option.role;

            return (
              <button
                key={option.role}
                type="button"
                disabled={isAnySubmitting}
                onClick={() => handleDemoLogin(option.role)}
                className={`group flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-left shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-60 ${option.accentBorder}`}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-900 text-white transition-transform group-hover:scale-105">
                    {isThisLoading ? (
                      <Loader2 className="h-5 w-5 animate-spin text-blue-400" />
                    ) : (
                      <Icon className="h-5 w-5 text-blue-400" />
                    )}
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {option.title}
                      </span>
                      <Badge variant={option.badgeVariant} className="text-[10px]">
                        {option.badgeText}
                      </Badge>
                      <span className="sr-only">{option.instantLabel}</span>
                    </div>
                    <p className="text-xs text-slate-600">{option.subtitle}</p>
                    <p className="font-mono text-[11px] text-slate-400">
                      {option.email} • {option.instantLabel}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5 text-xs font-semibold text-blue-600">
                  <span className="hidden sm:inline">
                    {isThisLoading ? "Memproses..." : "Masuk Instan"}
                  </span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </CardContent>
      </Card>

      <div className="relative flex items-center justify-center">
        <Separator className="w-full" />
        <span className="bg-slate-50 px-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          ATAU LOGIN KREDENSIAL MANUAL
        </span>
      </div>

      {/* Standard Credentials Login Card */}
      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-bold text-slate-900">
            Masuk dengan Akun Terdaftar
          </CardTitle>
          <CardDescription className="text-xs text-slate-500">
            Masukkan alamat email dan password untuk mengakses portal sesuai
            otorisasi RBAC Anda.
          </CardDescription>
        </CardHeader>

        <CardContent>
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
              <Label htmlFor="email">Alamat Email</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  id="email"
                  type="email"
                  placeholder="warga@civiccare.id"
                  autoComplete="email"
                  disabled={isAnySubmitting}
                  className="pl-9"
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
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  disabled={isAnySubmitting}
                  className="pl-9"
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
              variant="default"
              disabled={isAnySubmitting}
              className="w-full"
            >
              {isCredentialsPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Memverifikasi Sesi...</span>
                </>
              ) : (
                <span>Masuk ke Sistem CivicCare</span>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
