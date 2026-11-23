import * as React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { CategoryDomain, Prisma } from "@prisma/client";
import { ArrowUpRight, BookOpen, ShieldCheck } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { CivicCareLogo } from "@/components/layout/civiccare-logo";
import { BlogFilters } from "@/components/blog/blog-filters";

export const metadata: Metadata = {
  title: "Buletin Kesehatan & Infrastruktur | Civic Care Kabupaten Cirebon",
  description:
    "Kumpulan buletin resmi kewaspadaan dini penyakit, panduan sanitasi, dan progres perbaikan infrastruktur Kabupaten Cirebon.",
};

const VALID_DOMAINS = new Set<string>(Object.values(CategoryDomain));

interface PublicBlogPageProps {
  searchParams: Promise<{
    q?: string;
    domain?: string;
    categoryId?: string;
    sort?: string;
  }>;
}

function formatAuthorName(rawName: string): string {
  return rawName.replace(/\s*\([^)]*\)\s*/g, "").trim() || rawName;
}

function formatDateID(date: Date | null): string {
  if (!date) return "Belum diterbitkan";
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
        name: session.user.name ?? "Pengguna Civic Care",
        role: session.user.role,
      }
    : null;

  const activeSearch = resolved.q?.trim() ?? "";
  const rawDomain = resolved.domain?.trim() ?? "";
  const activeDomain = VALID_DOMAINS.has(rawDomain)
    ? (rawDomain as CategoryDomain)
    : "";
  const activeCategoryId = resolved.categoryId?.trim() ?? "";
  const activeSort: "newest" | "oldest" =
    resolved.sort === "oldest" ? "oldest" : "newest";
  const hasActiveFilter = Boolean(
    activeSearch || activeDomain || activeCategoryId || activeSort !== "newest"
  );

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
      orderBy: { publishedAt: activeSort === "oldest" ? "asc" : "desc" },
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        coverImageUrl: true,
        publishedAt: true,
        category: { select: { id: true, name: true, domain: true } },
        author: { select: { name: true, role: true } },
      },
    }),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: [{ domain: "asc" }, { name: "asc" }],
      select: { id: true, name: true, domain: true },
    }),
  ]);

  const showFeaturedLead = !hasActiveFilter && posts.length > 1;
  const featuredPost = showFeaturedLead ? posts[0] : null;
  const gridPosts = showFeaturedLead ? posts.slice(1) : posts;

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#18201D]">
      <PublicNavbar user={user} />

      <main
        id="konten-utama"
        className="mx-auto flex w-full max-w-[1680px] flex-1 flex-col gap-8 px-4 py-8 sm:gap-10 sm:px-6 sm:py-12 lg:px-10 lg:py-16"
      >
        {/* Split Editorial Header Aligned Pixel-Exact with Navbar */}
        <header className="flex flex-col justify-between gap-4 border-b border-[#DCE4DF] pb-8 lg:flex-row lg:items-end">
          <div className="space-y-3">
            <h1 className="font-display text-3xl font-bold leading-[1.15] tracking-[-0.02em] text-[#18201D] sm:text-4xl lg:text-5xl">
              Buletin Publik &amp; Info Kesehatan
            </h1>
            <p className="max-w-[58ch] text-base leading-[1.65] text-[#4A5550] sm:text-lg">
              Peringatan dini DBD, jadwal fogging, progres perbaikan jalan, dan
              panduan sanitasi lingkungan di Kabupaten Cirebon.
            </p>
          </div>
          <p className="shrink-0 text-sm font-medium tabular-nums text-[#4A5550]">
            <span className="font-bold text-[#18201D]">{posts.length}</span>{" "}
            buletin terbit
          </p>
        </header>

        {/* Sleek Single-Row Filter Toolbar */}
        <React.Suspense fallback={null}>
          <BlogFilters
            categories={categories}
            activeDomain={activeDomain}
            activeCategoryId={activeCategoryId}
            activeSearch={activeSearch}
            activeSort={activeSort}
          />
        </React.Suspense>

        {/* Article Listing */}
        {posts.length === 0 ? (
          <div className="squircle-lg flex min-h-[380px] flex-1 flex-col items-center justify-center border border-dashed border-[#DCE4DF] bg-[#F4F7F5] px-6 py-16 text-center">
            <BookOpen
              className="mb-3 h-7 w-7 text-[#4A5550]"
              aria-hidden="true"
            />
            <h2 className="font-display text-xl font-bold text-[#18201D]">
              Buletin Tidak Ditemukan
            </h2>
            <p className="mt-1.5 max-w-[44ch] text-base text-[#4A5550]">
              Tidak ada buletin terbit yang sesuai dengan pencarian atau topik
              yang Anda pilih.
            </p>
            <Link
              href="/blog"
              className="mt-5 inline-flex min-h-11 items-center rounded-full bg-[#1B614B] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#144B3A]"
            >
              Tampilkan Semua Buletin
            </Link>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Editorial Lead Story (Unfiltered Default View) */}
            {featuredPost && (
              <Link
                href={`/blog/${featuredPost.slug}`}
                className="squircle-xl group grid grid-cols-1 overflow-hidden border border-[#DCE4DF] bg-white transition-colors duration-150 hover:border-[#1B614B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B] lg:grid-cols-12"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#F4F7F5] lg:col-span-7 lg:aspect-auto lg:min-h-[380px]">
                  {featuredPost.coverImageUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={featuredPost.coverImageUrl}
                      alt={featuredPost.title}
                      width={960}
                      height={600}
                      fetchPriority="high"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[#4A5550]">
                      <BookOpen className="h-8 w-8" aria-hidden="true" />
                    </div>
                  )}
                </div>

                <div className="flex flex-col justify-between lg:col-span-5">
                  <div className="p-6 sm:p-8 lg:p-9">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-sm font-semibold text-[#1B614B]">
                        {featuredPost.category?.name ?? "Info Resmi"}
                      </span>
                      <time className="text-sm font-medium tabular-nums text-[#4A5550]">
                        {formatDateID(featuredPost.publishedAt)}
                      </time>
                    </div>

                    <h2 className="mt-4 font-display text-2xl font-bold leading-[1.25] tracking-[-0.015em] text-[#18201D] transition-colors duration-150 group-hover:text-[#1B614B] sm:text-3xl">
                      {featuredPost.title}
                    </h2>

                    <p className="mt-4 text-base leading-[1.65] text-[#4A5550]">
                      {featuredPost.excerpt}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DCE4DF] px-6 py-5 sm:px-8 lg:px-9">
                    <span className="inline-flex items-center gap-2 text-sm font-medium text-[#18201D]">
                      <span>{formatAuthorName(featuredPost.author.name)}</span>
                      {featuredPost.author.role === "ADMIN" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#E7EFEA] px-2.5 py-0.5 text-xs font-semibold text-[#14362B]">
                          <ShieldCheck
                            className="h-3.5 w-3.5 text-[#1B614B]"
                            aria-hidden="true"
                          />
                          <span>Admin</span>
                        </span>
                      )}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B614B]">
                      <span>Baca Buletin</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </Link>
            )}

            {/* 3-Column Bulletin Grid */}
            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {gridPosts.map((post) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="squircle-lg group flex flex-col overflow-hidden border border-[#DCE4DF] bg-white transition-colors duration-150 hover:border-[#1B614B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#F4F7F5]">
                    {post.coverImageUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={post.coverImageUrl}
                        alt={post.title}
                        width={600}
                        height={375}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[#4A5550]">
                        <BookOpen className="h-7 w-7" aria-hidden="true" />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="truncate text-sm font-semibold text-[#1B614B]">
                          {post.category?.name ?? "Info Resmi"}
                        </span>
                        <time className="shrink-0 text-[13px] font-medium tabular-nums text-[#4A5550]">
                          {formatDateID(post.publishedAt)}
                        </time>
                      </div>

                      <h2 className="mt-3.5 line-clamp-2 font-display text-xl font-bold leading-[1.35] text-[#18201D] transition-colors duration-150 group-hover:text-[#1B614B]">
                        {post.title}
                      </h2>

                      <p className="mt-2.5 line-clamp-2 text-[15px] leading-[1.6] text-[#4A5550]">
                        {post.excerpt}
                      </p>
                    </div>

                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#14362B] group-hover:text-[#1B614B]">
                      <span>Baca Buletin</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Consistent Pure White Civic Care Footer */}
      <footer className="mt-12 border-t border-[#DCE4DF] bg-white text-[#18201D]">
        <div className="mx-auto max-w-[1680px] px-4 py-12 sm:px-6 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-8 border-b border-[#DCE4DF] pb-8 md:flex-row md:items-center">
            <Link href="/" className="shrink-0">
              <CivicCareLogo theme="light" size="md" />
            </Link>

            <nav
              aria-label="Navigasi Footer"
              className="flex flex-wrap items-center gap-x-8 gap-y-2 text-base font-medium text-[#4A5550]"
            >
              <Link
                href="/#lacak-tiket"
                className="civic-link-underline inline-flex min-h-11 items-center transition-colors duration-150 hover:text-[#1B614B]"
              >
                Cek Tiket
              </Link>
              <Link
                href="/#cakupan-layanan"
                className="civic-link-underline inline-flex min-h-11 items-center transition-colors duration-150 hover:text-[#1B614B]"
              >
                Layanan
              </Link>
              <Link
                href="/#alur-penanganan"
                className="civic-link-underline inline-flex min-h-11 items-center transition-colors duration-150 hover:text-[#1B614B]"
              >
                Alur Kerja
              </Link>
              <Link
                href="/#tentang"
                className="civic-link-underline inline-flex min-h-11 items-center transition-colors duration-150 hover:text-[#1B614B]"
              >
                Bukti Foto
              </Link>
              <Link
                href="/#peta-pantauan"
                className="civic-link-underline inline-flex min-h-11 items-center transition-colors duration-150 hover:text-[#1B614B]"
              >
                Peta Cirebon
              </Link>
              <Link
                href="/#buletin"
                className="civic-link-underline inline-flex min-h-11 items-center transition-colors duration-150 hover:text-[#1B614B]"
              >
                Buletin
              </Link>
              <Link
                href="/login"
                className="civic-link-underline inline-flex min-h-11 items-center transition-colors duration-150 hover:text-[#1B614B]"
              >
                Masuk
              </Link>
            </nav>
          </div>

          <div className="mt-6 flex flex-col items-start justify-between gap-2 text-sm text-[#4A5550] sm:flex-row sm:items-center">
            <span>
              &copy; {new Date().getFullYear()} Civic Care, Pemerintah Kabupaten
              Cirebon.
            </span>
            <span>Photographs via Wikimedia Commons and Unsplash</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
