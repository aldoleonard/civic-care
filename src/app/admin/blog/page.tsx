import * as React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { PenSquare, ExternalLink } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import {
  BlogListManager,
  type AdminBlogListItem,
} from "@/components/admin/blog/blog-list-manager";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Kelola Buletin Kesehatan (CMS) | CivicCare Admin",
  description:
    "Sistem manajemen buletin kesehatan masyarakat resmi Dinas Kesehatan Kabupaten Cirebon yang terproteksi RBAC dan anti-XSS.",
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
      category: { select: { name: true } },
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
    authorName: p.author.name,
    publishedAt: p.publishedAt ? p.publishedAt.toISOString() : null,
    updatedAt: p.updatedAt.toISOString(),
  }));

  return (
    <React.Suspense fallback={null}>
      <DashboardShell
        user={user}
        breadcrumbs={[
          { label: "Surveillance", href: "/admin/dashboard" },
          { label: "Kelola Buletin" },
        ]}
        headerAction={
          <div className="flex items-center gap-2">
            <Link href="/blog" target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="sm">
                <ExternalLink className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Portal Publik</span>
              </Button>
            </Link>
            <Link href="/admin/blog/new">
              <Button variant="primary" size="sm">
                <PenSquare className="h-3.5 w-3.5" />
                <span>Tulis Buletin Baru</span>
              </Button>
            </Link>
          </div>
        }
      >
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl">
              Kelola Buletin Kesehatan Resmi
            </h1>
            <p className="mt-1 text-sm text-zinc-600">
              Publikasikan edukasi pencegahan penyakit dan imbauan resmi
              Kabupaten Cirebon. Setiap publikasi dan pengarsipan tercatat di
              Audit Log.
            </p>
          </div>
          <p className="font-mono text-xs tabular-nums text-zinc-500">
            Total {posts.length} artikel
          </p>
        </div>

        <BlogListManager posts={posts} />
      </DashboardShell>
    </React.Suspense>
  );
}
