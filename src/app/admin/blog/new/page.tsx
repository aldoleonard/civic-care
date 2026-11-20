import * as React from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { BlogEditorForm } from "@/components/admin/blog/blog-editor-form";

export const metadata: Metadata = {
  title: "Tulis Buletin Kesehatan Baru | CivicCare Admin",
  description:
    "Buat buletin kesehatan masyarakat baru dalam format Markdown anti-XSS untuk Kabupaten Cirebon.",
};

export default async function AdminNewBlogPage() {
  const user = await requireRole(["ADMIN"]);

  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <React.Suspense fallback={null}>
      <DashboardShell
        user={user}
        breadcrumbs={[
          { label: "Surveillance", href: "/admin/dashboard" },
          { label: "Kelola Buletin", href: "/admin/blog" },
          { label: "Tulis Buletin Baru" },
        ]}
      >
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl">
            Tulis Buletin Kesehatan Baru
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Susun artikel edukasi kesehatan atau peringatan dini penyakit
            Kabupaten Cirebon menggunakan editor Markdown aman.
          </p>
        </div>

        <BlogEditorForm mode="create" categories={categories} />
      </DashboardShell>
    </React.Suspense>
  );
}
