"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { BlogStatus, CategoryDomain } from "@prisma/client";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Loader2,
  PenSquare,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { BLOG_STATUS_CONFIG, formatDateTimeWIB } from "@/lib/status-meta";
import { transitionBlogStatusAction } from "@/actions/blog-actions";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

export interface AdminBlogListItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  status: BlogStatus;
  categoryName: string | null;
  categoryDomain: CategoryDomain | null;
  authorName: string;
  publishedAt: string | null;
  updatedAt: string;
}

type StatusTab = "ALL" | BlogStatus;

const PAGE_SIZE = 10;

const STATUS_DOT_COLORS: Record<BlogStatus, string> = {
  PUBLISHED: "#1B614B",
  DRAFT: "#D97706",
  ARCHIVED: "#64748B",
};

const DOMAIN_DOT_COLORS: Record<CategoryDomain, string> = {
  INFRASTRUCTURE: "#C48329",
  HEALTH_SANITATION: "#1B614B",
};

function formatShortName(raw: string): string {
  return raw.replace(/\s*\([^)]*\)\s*/g, "").trim() || raw;
}

export function BlogListManager({ posts }: { posts: AdminBlogListItem[] }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = React.useState<StatusTab>("ALL");
  const [query, setQuery] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const counts = React.useMemo(() => {
    let published = 0;
    let draft = 0;
    let archived = 0;
    for (const p of posts) {
      if (p.status === "PUBLISHED") published += 1;
      else if (p.status === "DRAFT") draft += 1;
      else if (p.status === "ARCHIVED") archived += 1;
    }
    return { ALL: posts.length, PUBLISHED: published, DRAFT: draft, ARCHIVED: archived };
  }, [posts]);

  const filteredPosts = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (activeTab !== "ALL" && post.status !== activeTab) return false;
      if (q) {
        const hay =
          `${post.title} ${post.slug} ${post.categoryName ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [posts, activeTab, query]);

  React.useEffect(() => {
    setPage(1);
  }, [activeTab, query]);

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const visiblePosts = filteredPosts.slice(startIdx, startIdx + PAGE_SIZE);
  const rangeStart = filteredPosts.length === 0 ? 0 : startIdx + 1;
  const rangeEnd = Math.min(startIdx + visiblePosts.length, filteredPosts.length);

  const hasFilters = activeTab !== "ALL" || Boolean(query.trim());

  const handleTransition = async (
    post: AdminBlogListItem,
    nextStatus: BlogStatus
  ) => {
    setFeedback(null);
    setBusyId(post.id);
    const result = await transitionBlogStatusAction(post.id, nextStatus);
    setBusyId(null);

    if (!result.success) {
      setFeedback({
        type: "error",
        text: result.error ?? "Gagal mengubah status buletin.",
      });
      return;
    }

    setFeedback({
      type: "success",
      text: result.message ?? "Status buletin berhasil diperbarui.",
    });
    router.refresh();
  };

  const statusTabs: Array<{ key: StatusTab; label: string }> = [
    { key: "ALL", label: "Semua" },
    { key: "PUBLISHED", label: "Terbit" },
    { key: "DRAFT", label: "Draf" },
    { key: "ARCHIVED", label: "Arsip" },
  ];

  const paginationBar = (
    <div className="flex flex-col items-center justify-between gap-4 border-t border-[#EEF2EF] bg-white px-5 py-4 sm:flex-row sm:px-6">
      <p className="text-sm tabular-nums text-[#4A5550]">
        Menampilkan{" "}
        <strong className="font-semibold text-[#18201D]">
          {rangeStart}-{rangeEnd}
        </strong>{" "}
        dari{" "}
        <strong className="font-semibold text-[#18201D]">
          {filteredPosts.length}
        </strong>{" "}
        buletin
      </p>

      {totalPages > 1 && (
        <nav
          aria-label="Navigasi halaman buletin"
          className="flex flex-wrap items-center justify-center gap-1.5"
        >
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#DCE4DF] bg-white px-3.5 text-sm font-semibold text-[#18201D] transition-colors hover:border-[#1B614B] hover:text-[#1B614B] disabled:cursor-not-allowed disabled:border-[#EEF2EF] disabled:bg-[#FAFBF9] disabled:text-[#9AA8A1]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Sebelumnya</span>
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPage(p)}
              aria-current={p === safePage ? "page" : undefined}
              className={cn(
                "inline-flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-sm font-semibold tabular-nums transition-colors",
                p === safePage
                  ? "bg-[#1B614B] text-white"
                  : "text-[#4A5550] hover:bg-[#F4F7F5] hover:text-[#18201D]"
              )}
            >
              {p}
            </button>
          ))}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#DCE4DF] bg-white px-3.5 text-sm font-semibold text-[#18201D] transition-colors hover:border-[#1B614B] hover:text-[#1B614B] disabled:cursor-not-allowed disabled:border-[#EEF2EF] disabled:bg-[#FAFBF9] disabled:text-[#9AA8A1]"
          >
            <span className="hidden sm:inline">Berikutnya</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </nav>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Segmented Status Filter + Search + iOS Squircle Table */}
      <section className="space-y-6">
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          {/* Apple-Style Segmented Control (Consistent with Antrean & Login) */}
          <div
            role="tablist"
            aria-label="Filter Status Buletin"
            className="civic-scrollbar-none flex w-full items-center gap-1 overflow-x-auto rounded-full border border-[#DCE4DF] bg-[#F4F7F5] p-1 sm:w-fit sm:max-w-full"
          >
            {statusTabs.map((tab) => {
              const isSelected = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(tab.key)}
                  className={cn(
                    "inline-flex h-9 flex-1 shrink-0 items-center justify-center gap-1.5 rounded-full px-3 text-sm leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B] sm:flex-none sm:gap-2 sm:px-4",
                    isSelected
                      ? "bg-white font-semibold text-[#14362B] shadow-[0_1px_3px_rgba(14,38,30,0.10)]"
                      : "font-medium text-[#4A5550] hover:text-[#18201D]"
                  )}
                >
                  <span>{tab.label}</span>
                  <span
                    className={cn(
                      "text-xs font-semibold leading-none tabular-nums",
                      isSelected ? "text-[#1B614B]" : "text-[#6B7671]"
                    )}
                  >
                    {counts[tab.key]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search + Reset */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:w-auto lg:min-w-[360px]">
            <div className="relative flex flex-1 items-center">
              <Search
                className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#4A5550]"
                aria-hidden="true"
              />
              <input
                type="text"
                inputMode="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari judul, slug, atau kategori..."
                className="squircle-md min-h-11 w-full border border-[#DCE4DF] bg-white py-2.5 pl-10 pr-10 text-base text-[#18201D] placeholder:text-[#4A5550]/75 transition-colors focus:border-[#1B614B] focus:outline-none focus:ring-1 focus:ring-[#1B614B] sm:text-sm"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Hapus pencarian"
                  className="absolute right-1.5 flex h-8 w-8 items-center justify-center rounded-full text-[#4A5550] transition-colors hover:bg-[#F4F7F5] hover:text-[#18201D]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setActiveTab("ALL");
                  setQuery("");
                }}
                className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#1B614B] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#144B3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B] sm:w-auto"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Reset Filter</span>
              </button>
            )}
          </div>
        </div>

        {feedback && (
          <Alert
            variant={feedback.type === "success" ? "success" : "destructive"}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
            )}
            <AlertDescription>{feedback.text}</AlertDescription>
          </Alert>
        )}

        {visiblePosts.length === 0 ? (
          <div className="squircle-lg flex flex-col items-center justify-center border border-dashed border-[#DCE4DF] bg-[#F8FAF8] px-6 py-16 text-center">
            <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#4A5550] ring-1 ring-[#DCE4DF]">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="font-display text-xl font-bold text-[#18201D]">
              Tidak Ada Buletin yang Cocok
            </h2>
            <p className="mt-1.5 max-w-[44ch] text-sm leading-[1.6] text-[#4A5550]">
              Ubah filter status atau kata kunci pencarian, atau mulai menulis
              buletin baru untuk warga Kabupaten Cirebon.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              {hasFilters && (
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-11 border-[#DCE4DF] bg-white px-5 text-sm"
                  onClick={() => {
                    setActiveTab("ALL");
                    setQuery("");
                  }}
                >
                  Reset Filter
                </Button>
              )}
              <Link href="/admin/blog/new">
                <Button variant="default" className="min-h-11 px-5 text-sm">
                  <PenSquare className="h-4 w-4" aria-hidden="true" />
                  <span>Tulis Buletin Baru</span>
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Desktop Smooth iOS Squircle Table Card */}
            <div className="squircle-lg hidden overflow-hidden border border-[#DCE4DF] bg-white lg:block">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Judul &amp; Tautan</TableHead>
                    <TableHead>Kategori</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="hidden xl:table-cell">Publikasi &amp; Penulis</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visiblePosts.map((post) => {
                    const statusCfg = BLOG_STATUS_CONFIG[post.status];
                    const statusDot = STATUS_DOT_COLORS[post.status];
                    const domainDot = post.categoryDomain
                      ? DOMAIN_DOT_COLORS[post.categoryDomain]
                      : "#64748B";
                    const isBusy = busyId === post.id;

                    return (
                      <TableRow key={post.id}>
                        <TableCell className="max-w-[200px] xl:max-w-[260px]">
                          <Link
                            href={`/admin/blog/${post.id}/edit`}
                            className="line-clamp-1 text-sm font-semibold text-[#18201D] transition-colors hover:text-[#1B614B]"
                          >
                            {post.title}
                          </Link>
                          <p className="mt-0.5 truncate font-mono text-xs text-[#6B7671]">
                            /blog/{post.slug}
                          </p>
                        </TableCell>

                        <TableCell className="max-w-[150px] xl:max-w-[190px]">
                          {post.categoryName ? (
                            <span className="flex items-center gap-2 text-sm font-medium text-[#18201D]">
                              <span
                                aria-hidden="true"
                                className="inline-block h-2 w-2 shrink-0 aspect-square rounded-full"
                                style={{ backgroundColor: domainDot }}
                              />
                              <span className="truncate">{post.categoryName}</span>
                            </span>
                          ) : (
                            <span className="text-sm text-[#6B7671]">Umum</span>
                          )}
                        </TableCell>

                        <TableCell className="whitespace-nowrap">
                          <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#18201D]">
                            <span
                              aria-hidden="true"
                              className="inline-block h-2 w-2 shrink-0 aspect-square rounded-full"
                              style={{ backgroundColor: statusDot }}
                            />
                            <span>{statusCfg.label}</span>
                          </span>
                        </TableCell>

                        <TableCell className="hidden whitespace-nowrap text-sm tabular-nums xl:table-cell">
                          <p className="font-medium text-[#18201D]">
                            {post.publishedAt
                              ? formatDateTimeWIB(post.publishedAt)
                              : "Belum terbit"}
                          </p>
                          <p className="mt-0.5 text-xs text-[#4A5550]">
                            {formatShortName(post.authorName)}
                          </p>
                        </TableCell>

                        <TableCell className="whitespace-nowrap text-right">
                          <div className="inline-flex items-center justify-end gap-3 text-sm font-semibold">
                            {post.status === "PUBLISHED" && (
                              <Link
                                href={`/blog/${post.slug}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="civic-link-underline-tight inline-flex items-center gap-1 text-[#4A5550] hover:text-[#18201D]"
                              >
                                <span>Publik</span>
                                <ExternalLink
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              </Link>
                            )}

                            {post.status !== "PUBLISHED" ? (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  handleTransition(post, "PUBLISHED")
                                }
                                className="civic-link-underline-tight inline-flex items-center gap-1.5 text-[#1B614B] hover:text-[#144B3A] disabled:opacity-50"
                              >
                                {isBusy && (
                                  <Loader2
                                    className="h-3.5 w-3.5 animate-spin"
                                    aria-hidden="true"
                                  />
                                )}
                                <span>Terbitkan</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  handleTransition(post, "ARCHIVED")
                                }
                                className="civic-link-underline-tight inline-flex items-center gap-1.5 text-[#4A5550] hover:text-[#18201D] disabled:opacity-50"
                              >
                                {isBusy && (
                                  <Loader2
                                    className="h-3.5 w-3.5 animate-spin"
                                    aria-hidden="true"
                                  />
                                )}
                                <span>Arsipkan</span>
                              </button>
                            )}

                            {post.status === "ARCHIVED" && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleTransition(post, "DRAFT")}
                                className="civic-link-underline-tight inline-flex items-center text-[#4A5550] hover:text-[#18201D] disabled:opacity-50"
                              >
                                Ke Draf
                              </button>
                            )}

                            <Link
                              href={`/admin/blog/${post.id}/edit`}
                              className="civic-link-underline-tight inline-flex items-center text-[#1B614B] hover:text-[#144B3A]"
                            >
                              Edit
                            </Link>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>

              {paginationBar}
            </div>

            {/* Mobile Smooth iOS Squircle Card List */}
            <div className="squircle-lg overflow-hidden border border-[#DCE4DF] bg-white lg:hidden">
              <div className="divide-y divide-[#EEF2EF] px-5">
                {visiblePosts.map((post) => {
                  const statusCfg = BLOG_STATUS_CONFIG[post.status];
                  const statusDot = STATUS_DOT_COLORS[post.status];
                  const isBusy = busyId === post.id;

                  return (
                    <div key={post.id} className="space-y-3 py-5 text-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 font-semibold text-[#18201D]">
                          <span
                            aria-hidden="true"
                            className="inline-block h-2 w-2 shrink-0 aspect-square rounded-full"
                            style={{ backgroundColor: statusDot }}
                          />
                          <span>{statusCfg.label}</span>
                        </span>
                        <span className="tabular-nums text-[#4A5550]">
                          {post.publishedAt
                            ? formatDateTimeWIB(post.publishedAt)
                            : "Belum terbit"}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <Link
                          href={`/admin/blog/${post.id}/edit`}
                          className="block text-base font-bold leading-snug text-[#18201D]"
                        >
                          {post.title}
                        </Link>
                        <div className="civic-dot-list text-sm text-[#4A5550]">
                          <div className="civic-dot-list-inner">
                            <span>{post.categoryName ?? "Umum"}</span>
                            <span>{formatShortName(post.authorName)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <Link
                          href={`/admin/blog/${post.id}/edit`}
                          className="flex-1"
                        >
                          <Button
                            variant="default"
                            className="min-h-11 w-full text-sm"
                          >
                            Edit Buletin
                          </Button>
                        </Link>

                        {post.status !== "PUBLISHED" ? (
                          <Button
                            type="button"
                            variant="outline"
                            disabled={isBusy}
                            onClick={() => handleTransition(post, "PUBLISHED")}
                            className="min-h-11 flex-1 border-[#DCE4DF] text-sm"
                          >
                            {isBusy ? (
                              <Loader2
                                className="h-4 w-4 animate-spin"
                                aria-hidden="true"
                              />
                            ) : (
                              <span>Terbitkan</span>
                            )}
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            variant="outline"
                            disabled={isBusy}
                            onClick={() => handleTransition(post, "ARCHIVED")}
                            className="min-h-11 flex-1 border-[#DCE4DF] text-sm"
                          >
                            {isBusy ? (
                              <Loader2
                                className="h-4 w-4 animate-spin"
                                aria-hidden="true"
                              />
                            ) : (
                              <span>Arsipkan</span>
                            )}
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {paginationBar}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
