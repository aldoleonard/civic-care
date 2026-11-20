import * as React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import { BLOG_STATUS_CONFIG } from "@/lib/status-meta";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { BlogEditorForm } from "@/components/admin/blog/blog-editor-form";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Edit Buletin Kesehatan | CivicCare Admin",
  description:
    "Perbarui konten, sampul, atau status publikasi buletin kesehatan resmi CivicCare.",
};

interface AdminEditBlogPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminEditBlogPage({
  params,
}: AdminEditBlogPageProps) {
  const user = await requireRole(["ADMIN"]);
  const { id } = await params;

  const [post, categories] = await Promise.all([
    prisma.blogPost.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        content: true,
        coverImageUrl: true,
        categoryId: true,
        status: true,
      },
    }),
    prisma.category.findMany({
      orderBy: [{ isActive: "desc" }, { name: "asc" }],
      select: { id: true, name: true },
    }),
  ]);

  if (!post) {
    notFound();
  }

  const statusCfg = BLOG_STATUS_CONFIG[post.status];

  return (
    <React.Suspense fallback={null}>
      <DashboardShell
        user={user}
        breadcrumbs={[
          { label: "Surveillance", href: "/admin/dashboard" },
          { label: "Kelola Buletin", href: "/admin/blog" },
          { label: "Edit Buletin" },
        ]}
        headerAction={
          post.status === "PUBLISHED" ? (
            <Link
              href={`/blog/${post.slug}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="outline" size="sm">
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Lihat Halaman Publik</span>
              </Button>
            </Link>
          ) : undefined
        }
      >
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <div className="mb-1.5 flex items-center gap-2">
              <span
                className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusCfg.badgeClass}`}
              >
                Status: {statusCfg.label}
              </span>
              <span className="font-mono text-xs text-zinc-500">
                /blog/{post.slug}
              </span>
            </div>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl">
              Edit Buletin Kesehatan
            </h1>
            <p className="mt-1 text-sm text-zinc-600">
              Perbarui isi artikel, kategori penyakit, gambar sampul, atau
              status publikasi.
            </p>
          </div>
        </div>

        <BlogEditorForm
          mode="edit"
          initialData={post}
          categories={categories}
        />
      </DashboardShell>
    </React.Suspense>
  );
}
