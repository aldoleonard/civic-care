import * as React from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-guard";
import { ROLE_BADGE_CONFIG } from "@/lib/status-meta";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ProfileSettingsForm } from "@/components/settings/profile-settings-form";

export const metadata: Metadata = {
  title: "Pengaturan Akun",
  description:
    "Kelola informasi profil dan kata sandi akun Civic Care Kabupaten Cirebon Anda.",
};

export default async function ProfileSettingsPage() {
  const sessionUser = await requireAuth();

  const dbUser = await prisma.user.findUnique({
    where: { id: sessionUser.id },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
    },
  });

  const activeUser = dbUser ?? {
    ...sessionUser,
    phone: null,
  };
  const roleCfg = ROLE_BADGE_CONFIG[activeUser.role];

  return (
    <DashboardShell
      user={{
        id: activeUser.id,
        name: activeUser.name,
        email: activeUser.email,
        role: activeUser.role,
      }}
      breadcrumbs={[{ label: "Pengaturan Akun" }]}
    >
      <div className="space-y-8">
        <div className="border-b border-[#DCE4DF] pb-6">
          <h1 className="font-display text-3xl font-bold tracking-[-0.02em] text-[#18201D] sm:text-4xl">
            Pengaturan Akun
          </h1>
          <p className="mt-2 max-w-[58ch] text-sm leading-[1.6] text-[#4A5550] sm:text-base sm:leading-[1.6]">
            Perbarui identitas profil dan jaga keamanan kata sandi akun Anda.
          </p>
        </div>

        <ProfileSettingsForm
          initialProfile={{
            name: activeUser.name,
            email: activeUser.email,
            phone: activeUser.phone ?? "",
            roleLabel: roleCfg.label,
          }}
        />
      </div>
    </DashboardShell>
  );
}
