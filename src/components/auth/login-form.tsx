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
      "Laporkan kerusakan infrastruktur atau indikasi penyakit di peta Kabupaten Cirebon dan pantau progres.",
    email: "warga@civiccare.id",
    icon: UserCheck,
  },
  {
    role: "PETUGAS",
    title: "Demo Petugas (Tim Lapangan)",
    description:
      "Triase prioritas, target SLA, verifikasi work order, dan unggah foto bukti penanganan.",
    email: "petugas@civiccare.id",
    icon: HardHat,
  },
  {
    role: "ADMIN",
    title: "Demo Admin (Pusat Pantauan)",
    description:
      "Pantau analitik KPI lintas domain, kelola buletin resmi, data master, dan periksa audit log.",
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
    <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
      {/* Left Column: Single Credentials Card */}
      <Card className="rounded-2xl lg:col-span-6">
        <CardHeader className="space-y-4 border-b border-[#D8D6CC] pb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/"
              className="rounded-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]"
            >
              <CivicCareLogo size="md" />
            </Link>

            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#D8D6CC] bg-[#F5F4EE] px-4 text-sm font-semibold text-[#18201D] transition-colors hover:bg-[#ECEAE2]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Kembali ke Beranda</span>
            </Link>
          </div>

          <div className="space-y-1.5 pt-2">
            <CardTitle className="font-display text-2xl font-bold text-[#18201D]">
              Masuk dengan Akun Resmi
            </CardTitle>
            <CardDescription className="max-w-[52ch] text-base leading-relaxed text-[#4A5550]">
              Masukkan alamat email dan kata sandi akun CivicCare Anda.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="pt-6">
          {serverError && (
            <Alert variant="destructive" className="mb-5">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Autentikasi Gagal</AlertTitle>
              <AlertDescription>{serverError}</AlertDescription>
            </Alert>
          )}

          <form
            onSubmit={handleSubmit(onSubmitCredentials)}
            className="space-y-5"
            noValidate
          >
            <div className="space-y-2">
              <Label
                htmlFor="email"
                className="text-sm font-semibold text-[#18201D]"
              >
                Alamat Email
              </Label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#4A5550]"
                  aria-hidden="true"
                />
                <Input
                  id="email"
                  type="email"
                  placeholder="warga@civiccare.id"
                  autoComplete="email"
                  disabled={isAnyPending}
                  className="h-12 pl-10 text-base"
                  {...register("email")}
                />
              </div>
              {errors.email && (
                <p className="text-sm font-medium text-[#8B2622]">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="password"
                className="text-sm font-semibold text-[#18201D]"
              >
                Kata Sandi
              </Label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#4A5550]"
                  aria-hidden="true"
                />
                <Input
                  id="password"
                  type="password"
                  placeholder="Masukkan kata sandi"
                  autoComplete="current-password"
                  disabled={isAnyPending}
                  className="h-12 pl-10 text-base"
                  {...register("password")}
                />
              </div>
              {errors.password && (
                <p className="text-sm font-medium text-[#8B2622]">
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
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Memverifikasi Sesi...</span>
                </>
              ) : (
                <span>Masuk ke Portal</span>
              )}
            </Button>
          </form>

          <p className="mt-6 max-w-[55ch] border-t border-[#D8D6CC] pt-5 text-sm leading-relaxed text-[#4A5550]">
            Sesi dilindungi enkripsi JWT HttpOnly dan pembatasan akses RBAC
            berlapis pada Middleware dan Server Actions.
          </p>
        </CardContent>
      </Card>

      {/* Right Column: Open Section Header + 3 Standalone Solid Role Cards (Zero Nested Cards) */}
      <div className="space-y-6 lg:col-span-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <Badge variant="default">Evaluasi Cepat 1-Click</Badge>
            <span className="font-mono text-sm font-semibold text-[#4A5550]">
              3 Peran RBAC
            </span>
          </div>
          <h2 className="font-display text-2xl font-bold text-[#18201D]">
            Akses Demo Instan (Tanpa Ketik Password)
          </h2>
          <p className="max-w-[55ch] text-base leading-relaxed text-[#4A5550]">
            Pilih salah satu peran di bawah untuk langsung masuk ke dashboard
            sesuai tupoksi akun demo Kabupaten Cirebon.
          </p>
        </div>

        <div className="space-y-4">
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
                className="group flex w-full items-center justify-between gap-4 rounded-2xl border border-[#D8D6CC] bg-white p-6 text-left transition-colors hover:border-[#14362B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:p-7"
              >
                <div className="flex items-start gap-4">
                  <div className="mt-1 text-[#14362B]">
                    {isThisLoading ? (
                      <Loader2 className="h-6 w-6 animate-spin" />
                    ) : (
                      <Icon className="h-6 w-6" />
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-display text-lg font-bold text-[#18201D]">
                        {item.title}
                      </span>
                      <span
                        className={`inline-flex rounded-full border px-3 py-0.5 text-xs font-semibold ${roleBadge.badgeClass}`}
                      >
                        {roleBadge.label}
                      </span>
                    </div>
                    <p className="max-w-[48ch] text-sm leading-relaxed text-[#4A5550] sm:text-base">
                      {item.description}
                    </p>
                    <p className="font-mono text-sm text-[#4A5550]">
                      {item.email}
                    </p>
                  </div>
                </div>

                <span className="shrink-0 rounded-full bg-[#E7EFEA] px-4 py-2 text-sm font-semibold text-[#14362B] transition-colors group-hover:bg-[#1B614B] group-hover:text-white">
                  {isThisLoading ? "Masuk..." : "Masuk"}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
