import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight, Calendar, ShieldCheck, User } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { CivicCareLogo } from "@/components/layout/civiccare-logo";
import { SafeMarkdownRenderer } from "@/components/blog/safe-markdown-renderer";
import { BlogShareBar } from "@/components/blog/blog-share-bar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

interface BlogPostDetailPageProps {
  params: Promise<{ slug: string }>;
}

function formatFullDateID(date: Date | null): string {
  if (!date) return "Belum diterbitkan";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

function formatAuthorName(rawName: string): string {
  return rawName.replace(/\s*\([^)]*\)\s*/g, "").trim() || rawName;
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
    return { title: "Buletin Tidak Ditemukan | Civic Care" };
  }

  return {
    title: `${post.title} | Buletin Civic Care`,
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
        name: session.user.name ?? "Pengguna Civic Care",
        role: session.user.role,
      }
    : null;

  // SECURITY INVARIANT (SECURITY.md SEC-TC-06):
  // Query ONLY PUBLISHED articles; DRAFT & ARCHIVED must return 404.
  const [post, relatedPosts] = await Promise.all([
    prisma.blogPost.findFirst({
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
        author: { select: { name: true, role: true } },
      },
    }),
    prisma.blogPost.findMany({
      where: {
        status: "PUBLISHED",
        slug: { not: slug },
      },
      orderBy: { publishedAt: "desc" },
      take: 3,
      select: {
        id: true,
        title: true,
        slug: true,
        publishedAt: true,
        category: { select: { name: true } },
      },
    }),
  ]);

  if (!post) {
    notFound();
  }

  const reportHref =
    user?.role === "WARGA" || user?.role === "ADMIN"
      ? "/warga/lapor"
      : "/login";

  return (
    <div className="min-h-screen bg-white text-[#18201D]">
      <PublicNavbar user={user} />

      <main
        id="konten-utama"
        className="mx-auto max-w-[1680px] px-4 py-8 sm:px-6 sm:py-12 lg:px-10 lg:py-14"
      >
        {/* Top Bar: Breadcrumb & Back Link Aligned Pixel-Exact with Navbar */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE4DF] pb-5 sm:mb-10">
          <Breadcrumb>
            <BreadcrumbList className="text-sm text-[#4A5550]">
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href="/" className="hover:text-[#1B614B]">
                    Beranda
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href="/blog" className="hover:text-[#1B614B]">
                    Buletin
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage className="font-semibold text-[#18201D]">
                  {post.title}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <Link
            href="/blog"
            className="civic-link-underline-tight inline-flex items-center gap-1.5 text-base font-semibold text-[#1B614B] transition-colors duration-150 hover:text-[#144B3A]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke Buletin</span>
          </Link>
        </div>

        {/* 12-Column Editorial Layout: Wide Navbar Alignment + Comfortable Reading Measure */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start lg:gap-16">
          {/* Main Reading Column (8 Cols) */}
          <article className="lg:col-span-8">
            <header className="space-y-5">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                <span className="font-semibold text-[#1B614B]">
                  {post.category?.name ?? "Info Resmi"}
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#4A5550]">
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                  <time className="tabular-nums">
                    {formatFullDateID(post.publishedAt)}
                  </time>
                </span>
                <span className="inline-flex items-center gap-2 text-[#18201D]">
                  <User className="h-4 w-4 text-[#4A5550]" aria-hidden="true" />
                  <span className="font-medium">
                    {formatAuthorName(post.author.name)}
                  </span>
                  {post.author.role === "ADMIN" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E7EFEA] px-2.5 py-0.5 text-xs font-semibold text-[#14362B]">
                      <ShieldCheck
                        className="h-3.5 w-3.5 text-[#1B614B]"
                        aria-hidden="true"
                      />
                      <span>Admin</span>
                    </span>
                  )}
                </span>
              </div>

              <h1 className="max-w-none font-display text-3xl font-bold leading-[1.18] tracking-[-0.02em] text-[#18201D] sm:text-4xl lg:text-[44px]">
                {post.title}
              </h1>

              <p className="max-w-none text-lg leading-[1.65] text-[#4A5550]">
                {post.excerpt}
              </p>
            </header>

            {post.coverImageUrl && (
              <div className="squircle-lg my-8 aspect-[16/9] w-full overflow-hidden bg-[#F4F7F5]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.coverImageUrl}
                  alt={post.title}
                  width={1200}
                  height={675}
                  fetchPriority="high"
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            {/* XSS-Safe Markdown Body Aligned Flush with Cover Image & Share Bar */}
            <div className="w-full pt-2 text-base leading-[1.75] text-[#18201D]">
              <SafeMarkdownRenderer content={post.content} />
            </div>

            <BlogShareBar title={post.title} slug={post.slug} />
          </article>

          {/* Sticky Editorial Sidebar (4 Cols): Civic CTA + Other Bulletins */}
          <aside className="space-y-8 lg:sticky lg:top-28 lg:col-span-4">
            <div className="squircle-xl bg-[#0E261E] p-7 text-white">
              <h2 className="font-display text-2xl font-bold leading-[1.25] text-white">
                Temukan Masalah di Sekitar Anda?
              </h2>
              <p className="mt-3 text-base leading-[1.6] text-[#C2CEC8]">
                Laporkan titik lokasi dan foto agar petugas Kabupaten Cirebon
                dapat segera menindaklanjuti.
              </p>
              <Link
                href={reportHref}
                className="mt-6 inline-flex min-h-[50px] w-full items-center justify-between gap-4 rounded-full bg-[#1B614B] py-1.5 pl-6 pr-1.5 text-base font-semibold text-white transition-colors duration-150 hover:bg-[#144B3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>Buat Laporan</span>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#14362B] text-white">
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            </div>

            {relatedPosts.length > 0 && (
              <div className="space-y-4">
                <h2 className="border-b border-[#DCE4DF] pb-3.5 font-display text-xl font-bold text-[#18201D]">
                  Buletin Lainnya
                </h2>
                <ul className="divide-y divide-[#DCE4DF]">
                  {relatedPosts.map((item) => (
                    <li key={item.id} className="w-full max-w-none py-4 first:pt-1">
                      <Link
                        href={`/blog/${item.slug}`}
                        className="group block space-y-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]"
                      >
                        <p className="text-sm font-semibold text-[#1B614B]">
                          {item.category?.name ?? "Info Resmi"}
                        </p>
                        <h3 className="font-display text-[17px] font-bold leading-[1.4] text-[#18201D] transition-colors group-hover:text-[#1B614B]">
                          {item.title}
                        </h3>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </main>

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
