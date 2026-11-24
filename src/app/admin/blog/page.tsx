import * as React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { PenSquare } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import {
  BlogListManager,
  type AdminBlogListItem,
} from "@/components/admin/blog/blog-list-manager";

export const metadata: Metadata = {
  title: "Kelola Buletin",
  description:
    "Kelola publikasi buletin edukasi kesehatan dan kabar layanan resmi Pemerintah Kabupaten Cirebon.",
};

export default async function AdminBlogPage() {
  const user = await requireRole(["ADMIN"]);

  const rawPosts = await prisma.blogPost.findMany({
    orderBy: [{ updatedAt: "desc" }],
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      status: true,
      publishedAt: true,
      updatedAt: true,
      category: { select: { name: true, domain: true } },
      author: { select: { name: true } },
    },
  });

  const posts: AdminBlogListItem[] = rawPosts.map((p) => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    excerpt: p.excerpt,
    status: p.status,
    categoryName: p.category?.name ?? null,
    categoryDomain: p.category?.domain ?? null,
    authorName: p.author.name,
    publishedAt: p.publishedAt ? p.publishedAt.toISOString() : null,
    updatedAt: p.updatedAt.toISOString(),
  }));

  return (
    <React.Suspense fallback={null}>
      <DashboardShell
        user={user}
        breadcrumbs={[
          { label: "Ringkasan Surveilans", href: "/admin/dashboard" },
          { label: "Kelola Buletin" },
        ]}
      >
        <div className="space-y-8">
          {/* Direct-to-Work Page Heading */}
          <div className="flex flex-col justify-between gap-4 border-b border-[#DCE4DF] pb-6 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-3xl font-bold tracking-[-0.02em] text-[#18201D] sm:text-4xl">
                Kelola Buletin Resmi
              </h1>
              <p className="mt-2 max-w-[58ch] text-sm leading-[1.6] text-[#4A5550] sm:text-base sm:leading-[1.6]">
                Terbitkan buletin edukasi dan kabar layanan Cirebon.
              </p>
            </div>

            <Link
              href="/admin/blog/new"
              className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2.5 rounded-full bg-[#1B614B] px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#144B3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B] sm:w-auto"
            >
              <PenSquare className="h-4 w-4" aria-hidden="true" />
              <span>Tulis Buletin Baru</span>
            </Link>
          </div>

          <BlogListManager posts={posts} />
        </div>
      </DashboardShell>
    </React.Suspense>
  );
}
