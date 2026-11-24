import * as React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import { getRoleHomeDashboard } from "@/auth.config";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { SecuritySettingsPanel } from "@/components/settings/security-settings-panel";

export const metadata: Metadata = {
  title: "Keamanan & 2FA",
  description:
    "Kelola autentikasi dua faktor (TOTP) dan pantau riwayat aktivitas login akun Civic Care Anda.",
};

export default async function SecuritySettingsPage() {
  const sessionUser = await requireRole(["WARGA", "PETUGAS", "ADMIN"]);

  const [dbUser, activities] = await Promise.all([
    prisma.user.findUnique({
      where: { id: sessionUser.id },
      select: { totpEnabled: true },
    }),
    prisma.loginActivity.findMany({
      where: { userId: sessionUser.id },
      orderBy: { createdAt: "desc" },
      take: 8,
      select: {
        id: true,
        success: true,
        reason: true,
        ipAddress: true,
        userAgent: true,
        createdAt: true,
      },
    }),
  ]);

  if (!dbUser) {
    redirect("/login");
  }

  const homeHref = getRoleHomeDashboard(sessionUser.role);

  return (
    <DashboardShell
      user={sessionUser}
      breadcrumbs={[
        { label: "Beranda", href: homeHref },
        { label: "Keamanan & 2FA" },
      ]}
    >
      <div className="space-y-8">
        <div className="border-b border-[#DCE4DF] pb-6">
          <h1 className="font-display text-3xl font-bold tracking-[-0.02em] text-[#18201D] sm:text-4xl">
            Keamanan &amp; 2FA
          </h1>
          <p className="mt-2 max-w-[60ch] text-sm leading-[1.6] text-[#4A5550] sm:text-base sm:leading-[1.6]">
            Aktifkan verifikasi dua langkah TOTP dan tinjau riwayat masuk akun
            Anda.
          </p>
        </div>

        <SecuritySettingsPanel
          totpEnabled={dbUser.totpEnabled}
          activities={activities.map((a) => ({
            ...a,
            createdAt: a.createdAt.toISOString(),
          }))}
        />
      </div>
    </DashboardShell>
  );
}
