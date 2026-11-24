import * as React from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import {
  UserManager,
  type ManagedUserItem,
} from "@/components/admin/users/user-manager";

export const metadata: Metadata = {
  title: "Kelola Pengguna",
  description:
    "Kelola akun Admin, Petugas Lapangan, dan Warga terdaftar pada platform Civic Care Kabupaten Cirebon.",
};

export default async function AdminUsersPage() {
  const currentUser = await requireRole(["ADMIN"]);

  const rawUsers = await prisma.user.findMany({
    orderBy: [{ role: "desc" }, { createdAt: "desc" }],
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
      totpEnabled: true,
      createdAt: true,
      _count: {
        select: {
          reportsCreated: true,
          reportsHandled: true,
          blogPosts: true,
        },
      },
    },
  });

  const users: ManagedUserItem[] = rawUsers.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    role: u.role,
    isActive: u.isActive,
    totpEnabled: u.totpEnabled,
    createdAt: u.createdAt.toISOString(),
    reportsCreatedCount: u._count.reportsCreated,
    reportsHandledCount: u._count.reportsHandled,
    blogPostsCount: u._count.blogPosts,
  }));

  return (
    <React.Suspense fallback={null}>
      <DashboardShell
        user={currentUser}
        breadcrumbs={[
          { label: "Ringkasan Surveilans", href: "/admin/dashboard" },
          { label: "Kelola Pengguna" },
        ]}
      >
        <UserManager users={users} currentAdminId={currentUser.id} />
      </DashboardShell>
    </React.Suspense>
  );
}
