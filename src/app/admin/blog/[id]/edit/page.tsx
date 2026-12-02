import * as React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { BlogStatus } from "@prisma/client";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import { BLOG_STATUS_CONFIG } from "@/lib/status-meta";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { BlogEditorForm } from "@/components/admin/blog/blog-editor-form";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Edit Buletin",
  description:
    "Perbarui konten, sampul, atau status publikasi buletin resmi Civic Care Kabupaten Cirebon.",
};

const STATUS_DOT_COLORS: Record<BlogStatus, string> = {
  PUBLISHED: "#1B614B",
  DRAFT: "#D97706",
  ARCHIVED: "#64748B",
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
  const statusDot = STATUS_DOT_COLORS[post.status];

  return (
    <React.Suspense fallback={null}>
      <DashboardShell
        user={user}
        breadcrumbs={[
          { label: "Ringkasan Surveilans", href: "/admin/dashboard" },
          { label: "Kelola Buletin", href: "/admin/blog" },
          { label: "Edit Buletin" },
        ]}
      >
        <div className="space-y-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-3">
              <Link
                href="/admin/blog"
                className="civic-link-underline-tight inline-flex items-center gap-1.5 text-base font-semibold text-[#1B614B] transition-colors duration-150 hover:text-[#144B3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Kembali ke Daftar Buletin</span>
              </Link>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="inline-flex items-center gap-2 font-semibold text-[#18201D]">
                    <span
                      aria-hidden="true"
                      className="inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full"
                      style={{ backgroundColor: statusDot }}
                    />
                    <span>{statusCfg.label}</span>
                  </span>
                  <span aria-hidden="true" className="text-[#9AA8A1]">
                    ·
                  </span>
                  <span className="font-mono text-[13px] text-[#4A5550]">
                    /blog/{post.slug}
                  </span>
                </div>
                <h1 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#18201D] sm:text-3xl">
                  Edit Buletin Resmi
                </h1>
                <p className="max-w-[58ch] text-base leading-[1.6] text-[#4A5550]">
                  Perbarui isi artikel, kategori, sampul, atau status publikasi.
                </p>
              </div>
            </div>

            {post.status === "PUBLISHED" && (
              <Link
                href={`/blog/${post.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto"
              >
                <Button
                  variant="outline"
                  className="min-h-11 w-full border-[#DCE4DF] bg-white px-5 text-sm text-[#0E261E] hover:border-[#C5D6CC] hover:bg-[#E7EFEA] sm:w-auto"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  <span>Lihat di Portal Publik</span>
                </Button>
              </Link>
            )}
          </div>

          <BlogEditorForm
            mode="edit"
            initialData={post}
            categories={categories}
          />
        </div>
      </DashboardShell>
    </React.Suspense>
  );
}
