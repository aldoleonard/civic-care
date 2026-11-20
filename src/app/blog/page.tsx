import * as React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { CategoryDomain, Prisma } from "@prisma/client";
import { BookOpen, Newspaper } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { DomainBadge } from "@/components/reports/domain-badge";
import { BlogFilters } from "@/components/blog/blog-filters";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Buletin Kesehatan & Keamanan Publik | CivicCare Kabupaten Cirebon",
  description:
    "Kumpulan buletin resmi kewaspadaan dini penyakit, panduan sanitasi, dan edukasi keamanan data masyarakat Kabupaten Cirebon.",
};

const VALID_DOMAINS = new Set<string>(Object.values(CategoryDomain));

interface PublicBlogPageProps {
  searchParams: Promise<{
    q?: string;
    domain?: string;
    categoryId?: string;
  }>;
}

function formatDateID(date: Date | null): string {
  if (!date) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

export default async function PublicBlogPage({
  searchParams,
}: PublicBlogPageProps) {
  const [session, resolved] = await Promise.all([auth(), searchParams]);
  const user = session?.user
    ? {
        id: session.user.id,
        name: session.user.name ?? "Pengguna CivicCare",
        role: session.user.role,
      }
    : null;

  const activeSearch = resolved.q?.trim() ?? "";
  const rawDomain = resolved.domain?.trim() ?? "";
  const activeDomain = VALID_DOMAINS.has(rawDomain)
    ? (rawDomain as CategoryDomain)
    : "";
  const activeCategoryId = resolved.categoryId?.trim() ?? "";

  // SECURITY INVARIANT: Strictly query ONLY PUBLISHED articles on public portal
  const whereClause: Prisma.BlogPostWhereInput = {
    status: "PUBLISHED",
  };

  if (activeDomain) {
    whereClause.category = { domain: activeDomain };
  }

  if (activeCategoryId) {
    whereClause.categoryId = activeCategoryId;
  }

  if (activeSearch) {
    whereClause.OR = [
      { title: { contains: activeSearch, mode: "insensitive" } },
      { excerpt: { contains: activeSearch, mode: "insensitive" } },
    ];
  }

  const [posts, categories] = await Promise.all([
    prisma.blogPost.findMany({
      where: whereClause,
      orderBy: { publishedAt: "desc" },
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        coverImageUrl: true,
        publishedAt: true,
        category: { select: { id: true, name: true, domain: true } },
        author: { select: { name: true } },
      },
    }),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: [{ domain: "asc" }, { name: "asc" }],
      select: { id: true, name: true, domain: true },
    }),
  ]);

  return (
    <div className="min-h-screen bg-[#F4F6F3] text-zinc-950">
      <PublicNavbar user={user} />

      <main className="mx-auto max-w-[1380px] space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        {/* Page Heading */}
        <div className="space-y-2 border-b border-zinc-200/90 pb-7">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-800/15 bg-white px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#0D6E5E]">
            <Newspaper className="h-3.5 w-3.5" />
            Publikasi Resmi Pemerintah Kabupaten Cirebon
          </span>
          <h1 className="font-display text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl">
            Buletin Publik &amp; Edukasi Kesehatan
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-zinc-600 sm:text-lg">
            Peringatan dini penyakit lingkungan, jadwal fogging, progres
            perbaikan infrastruktur, serta panduan keamanan sistem CivicCare.
          </p>
        </div>

        {/* Search & Category Filter Pills */}
        <React.Suspense fallback={null}>
          <BlogFilters
            categories={categories}
            activeDomain={activeDomain}
            activeCategoryId={activeCategoryId}
            activeSearch={activeSearch}
          />
        </React.Suspense>

        {/* Article Grid */}
        {posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-14 text-center">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-md border border-zinc-200 bg-zinc-50 text-zinc-400">
              <BookOpen className="h-5 w-5" />
            </div>
            <h2 className="text-sm font-semibold text-zinc-950">
              Buletin Tidak Ditemukan
            </h2>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-zinc-500">
              Tidak ada buletin terbit yang sesuai dengan kata kunci atau
              kategori penyakit yang Anda pilih.
            </p>
            <Link href="/blog" className="mt-4">
              <Button variant="outline" size="sm">
                Tampilkan Semua Buletin
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 rounded-lg"
              >
                <Card className="flex h-full flex-col overflow-hidden transition-colors group-hover:border-zinc-300">
                  <div className="aspect-[16/9] w-full overflow-hidden border-b border-zinc-200 bg-zinc-100">
                    {post.coverImageUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={post.coverImageUrl}
                        alt={post.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-zinc-400">
                        <BookOpen className="h-6 w-6" />
                      </div>
                    )}
                  </div>

                  <CardContent className="flex flex-1 flex-col justify-between p-5">
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {post.category?.domain && (
                            <DomainBadge domain={post.category.domain} />
                          )}
                          <span className="inline-flex rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-[11px] font-medium text-zinc-700">
                            {post.category?.name ?? "Keamanan & Edukasi"}
                          </span>
                        </div>
                        <time className="font-mono text-[11px] tabular-nums text-zinc-500">
                          {formatDateID(post.publishedAt)}
                        </time>
                      </div>

                      <h2 className="line-clamp-2 text-base font-semibold leading-snug text-zinc-950 group-hover:text-teal-700">
                        {post.title}
                      </h2>

                      <p className="line-clamp-3 text-sm leading-relaxed text-zinc-600">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-xs">
                      <span className="truncate text-zinc-500">
                        {post.author.name}
                      </span>
                      <span className="shrink-0 font-medium text-teal-700">
                        Baca Selengkapnya →
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
