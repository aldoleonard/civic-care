import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Calendar, FilePlus2, User } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { DomainBadge } from "@/components/reports/domain-badge";
import { SafeMarkdownRenderer } from "@/components/blog/safe-markdown-renderer";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";

interface BlogPostDetailPageProps {
  params: Promise<{ slug: string }>;
}

function formatFullDateID(date: Date | null): string {
  if (!date) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

export async function generateMetadata({
  params,
}: BlogPostDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({
    where: { slug, status: "PUBLISHED" },
    select: { title: true, excerpt: true },
  });

  if (!post) {
    return { title: "Buletin Tidak Ditemukan | CivicCare" };
  }

  return {
    title: `${post.title} | Buletin CivicCare`,
    description: post.excerpt,
  };
}

export default async function BlogPostDetailPage({
  params,
}: BlogPostDetailPageProps) {
  const [{ slug }, session] = await Promise.all([params, auth()]);

  const user = session?.user
    ? {
        id: session.user.id,
        name: session.user.name ?? "Pengguna CivicCare",
        role: session.user.role,
      }
    : null;

  // SECURITY INVARIANT (SECURITY.md SEC-TC-06):
  // Query ONLY PUBLISHED articles; DRAFT & ARCHIVED must return 404.
  const post = await prisma.blogPost.findFirst({
    where: {
      slug,
      status: "PUBLISHED",
    },
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      content: true,
      coverImageUrl: true,
      publishedAt: true,
      category: { select: { id: true, name: true, domain: true } },
      author: { select: { name: true } },
    },
  });

  if (!post) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950">
      <PublicNavbar user={user} />

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
        {/* Breadcrumb & Back Link */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href="/">Beranda</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href="/blog">Buletin Kesehatan</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage className="max-w-[180px] truncate sm:max-w-[260px]">
                  {post.title}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke Buletin</span>
          </Link>
        </div>

        {/* Distraction-Free Editorial Article Card */}
        <article className="rounded-lg border border-zinc-200 bg-white p-5 sm:p-8">
          <header className="space-y-4 border-b border-zinc-200 pb-6">
            <div className="flex flex-wrap items-center gap-2">
              {post.category?.domain && (
                <DomainBadge domain={post.category.domain} />
              )}
              <span className="inline-flex rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-xs font-medium text-zinc-700">
                {post.category?.name ?? "Keamanan & Edukasi"}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs tabular-nums text-zinc-500">
                <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                {formatFullDateID(post.publishedAt)}
              </span>
            </div>

            <h1 className="text-2xl font-semibold leading-tight tracking-tight text-zinc-950 sm:text-3xl">
              {post.title}
            </h1>

            <p className="text-sm leading-relaxed text-zinc-600 sm:text-base">
              {post.excerpt}
            </p>

            <div className="flex items-center gap-2 pt-1 text-xs text-zinc-600">
              <User className="h-3.5 w-3.5 text-zinc-400" />
              <span>
                Ditulis oleh{" "}
                <strong className="font-medium text-zinc-900">
                  {post.author.name}
                </strong>
              </span>
            </div>
          </header>

          {post.coverImageUrl && (
            <div className="my-6 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.coverImageUrl}
                alt={post.title}
                className="aspect-[16/9] w-full object-cover"
              />
            </div>
          )}

          {/* XSS-Safe Markdown Body */}
          <div className="pt-2">
            <SafeMarkdownRenderer content={post.content} />
          </div>
        </article>

        {/* Civic Action Callout */}
        <div className="mt-6 flex flex-col justify-between gap-4 rounded-lg border border-zinc-200 bg-white p-5 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-zinc-950">
              Menemukan risiko kesehatan di lingkungan sekitar Anda?
            </h2>
            <p className="text-xs text-zinc-600">
              Laporkan titik lokasi dan bukti foto agar petugas surveilans
              Kabupaten Cirebon dapat segera menindaklanjuti.
            </p>
          </div>
          <Link
            href={
              user?.role === "WARGA" || user?.role === "ADMIN"
                ? "/warga/lapor"
                : "/login"
            }
            className="shrink-0"
          >
            <Button variant="primary" className="min-h-11 w-full sm:w-auto">
              <FilePlus2 className="h-4 w-4" />
              <span>Laporkan Kasus</span>
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
