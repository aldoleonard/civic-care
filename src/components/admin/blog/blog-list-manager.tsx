"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { BlogStatus } from "@prisma/client";
import {
  Archive,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Loader2,
  Pencil,
  PenSquare,
  Search,
  Send,
  RotateCcw,
} from "lucide-react";
import { BLOG_STATUS_CONFIG, formatDateTimeWIB } from "@/lib/status-meta";
import { transitionBlogStatusAction } from "@/actions/blog-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export interface AdminBlogListItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  status: BlogStatus;
  categoryName: string | null;
  authorName: string;
  publishedAt: string | null;
  updatedAt: string;
}

type StatusTab = "ALL" | BlogStatus;

export function BlogListManager({ posts }: { posts: AdminBlogListItem[] }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = React.useState<StatusTab>("ALL");
  const [query, setQuery] = React.useState("");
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
    return { all: posts.length, published, draft, archived };
  }, [posts]);

  const filteredPosts = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (activeTab !== "ALL" && post.status !== activeTab) return false;
      if (q) {
        const hay = `${post.title} ${post.slug} ${post.categoryName ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [posts, activeTab, query]);

  const handleTransition = async (post: AdminBlogListItem, nextStatus: BlogStatus) => {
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

  return (
    <div className="space-y-4">
      {/* Filter & Search Toolbar */}
      <div className="flex flex-col gap-3 rounded-lg border border-zinc-200/80 bg-zinc-50/80 p-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as StatusTab)}
          className="w-full lg:w-auto"
        >
          <TabsList className="grid w-full grid-cols-4 bg-zinc-200/70 lg:inline-flex lg:w-auto">
            <TabsTrigger value="ALL" className="text-xs">
              Semua ({counts.all})
            </TabsTrigger>
            <TabsTrigger value="PUBLISHED" className="text-xs">
              Terbit ({counts.published})
            </TabsTrigger>
            <TabsTrigger value="DRAFT" className="text-xs">
              Draf ({counts.draft})
            </TabsTrigger>
            <TabsTrigger value="ARCHIVED" className="text-xs">
              Arsip ({counts.archived})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="relative w-full lg:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul, slug, atau kategori..."
            className="h-9 bg-white pl-9 text-xs shadow-none"
          />
        </div>
      </div>

      {feedback && (
        <Alert variant={feedback.type === "success" ? "success" : "destructive"}>
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          <AlertDescription>{feedback.text}</AlertDescription>
        </Alert>
      )}

      {filteredPosts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-12 text-center">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-md border border-zinc-200 bg-zinc-50 text-zinc-400">
            <BookOpen className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-semibold text-zinc-950">
            Tidak Ada Buletin yang Cocok
          </h3>
          <p className="mt-1 max-w-sm text-xs text-zinc-500">
            Ubah filter tab status atau tulis buletin kesehatan masyarakat baru
            untuk warga Kabupaten Cirebon.
          </p>
          <div className="mt-4 flex items-center gap-2">
            {(activeTab !== "ALL" || query) && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setActiveTab("ALL");
                  setQuery("");
                }}
              >
                Reset Filter
              </Button>
            )}
            <Link href="/admin/blog/new">
              <Button variant="primary" size="sm">
                <PenSquare className="h-3.5 w-3.5" />
                <span>Tulis Buletin Baru</span>
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Desktop Official shadcn/ui Table */}
          <div className="hidden overflow-hidden rounded-lg border border-zinc-200/80 bg-white md:block">
            <Table>
              <TableHeader>
                <TableRow className="bg-zinc-50/80 hover:bg-zinc-50/80">
                  <TableHead className="px-4 text-xs">
                    Judul &amp; Slug URL
                  </TableHead>
                  <TableHead className="px-4 text-xs">Kategori</TableHead>
                  <TableHead className="px-4 text-xs">Status</TableHead>
                  <TableHead className="px-4 text-xs">Terbit / Diperbarui</TableHead>
                  <TableHead className="px-4 text-right text-xs">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPosts.map((post) => {
                  const statusCfg = BLOG_STATUS_CONFIG[post.status];
                  const isBusy = busyId === post.id;

                  return (
                    <TableRow key={post.id} className="text-xs">
                      <TableCell className="max-w-md px-4 py-3.5 align-top">
                        <Link
                          href={`/admin/blog/${post.id}/edit`}
                          className="font-semibold text-zinc-950 hover:text-teal-700 hover:underline"
                        >
                          {post.title}
                        </Link>
                        <p className="mt-0.5 font-mono text-[11px] text-zinc-500">
                          /blog/{post.slug}
                        </p>
                      </TableCell>
                      <TableCell className="whitespace-nowrap px-4 py-3.5 align-top text-zinc-600">
                        {post.categoryName ? (
                          <span className="inline-flex rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] font-medium text-zinc-700">
                            {post.categoryName}
                          </span>
                        ) : (
                          <span className="text-zinc-400">Umum</span>
                        )}
                      </TableCell>
                      <TableCell className="whitespace-nowrap px-4 py-3.5 align-top">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusCfg.badgeClass}`}
                        >
                          {statusCfg.label}
                        </span>
                      </TableCell>
                      <TableCell className="whitespace-nowrap px-4 py-3.5 align-top font-mono text-[11px] tabular-nums text-zinc-500">
                        {post.publishedAt ? (
                          <div>
                            <p className="text-zinc-700">
                              {formatDateTimeWIB(post.publishedAt)}
                            </p>
                            <p className="text-[10px] text-zinc-400">
                              Oleh {post.authorName}
                            </p>
                          </div>
                        ) : (
                          <div>
                            <p>Belum terbit</p>
                            <p className="text-[10px] text-zinc-400">
                              Edit: {formatDateTimeWIB(post.updatedAt)}
                            </p>
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="whitespace-nowrap px-4 py-3.5 align-top text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {post.status === "PUBLISHED" && (
                            <Link
                              href={`/blog/${post.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <Button
                                variant="ghost"
                                size="sm"
                                title="Buka halaman publik"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                                <span>Publik</span>
                              </Button>
                            </Link>
                          )}

                          {post.status !== "PUBLISHED" ? (
                            <Button
                              variant="emerald"
                              size="sm"
                              disabled={isBusy}
                              onClick={() => handleTransition(post, "PUBLISHED")}
                            >
                              {isBusy ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Send className="h-3.5 w-3.5" />
                              )}
                              <span>Terbitkan</span>
                            </Button>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={isBusy}
                              onClick={() => handleTransition(post, "ARCHIVED")}
                            >
                              {isBusy ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Archive className="h-3.5 w-3.5" />
                              )}
                              <span>Arsipkan</span>
                            </Button>
                          )}

                          {post.status === "ARCHIVED" && (
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={isBusy}
                              onClick={() => handleTransition(post, "DRAFT")}
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              <span>Ke Draf</span>
                            </Button>
                          )}

                          <Link href={`/admin/blog/${post.id}/edit`}>
                            <Button variant="outline" size="sm">
                              <Pencil className="h-3.5 w-3.5" />
                              <span>Edit</span>
                            </Button>
                          </Link>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="space-y-3 md:hidden">
            {filteredPosts.map((post) => {
              const statusCfg = BLOG_STATUS_CONFIG[post.status];
              const isBusy = busyId === post.id;

              return (
                <div
                  key={post.id}
                  className="space-y-3 rounded-lg border border-zinc-200 bg-white p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusCfg.badgeClass}`}
                    >
                      {statusCfg.label}
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-zinc-500">
                      {post.publishedAt
                        ? formatDateTimeWIB(post.publishedAt)
                        : "Belum terbit"}
                    </span>
                  </div>

                  <div>
                    <Link
                      href={`/admin/blog/${post.id}/edit`}
                      className="text-sm font-semibold text-zinc-950 hover:text-teal-700"
                    >
                      {post.title}
                    </Link>
                    <p className="mt-0.5 font-mono text-[11px] text-zinc-500">
                      /blog/{post.slug}
                    </p>
                    {post.categoryName && (
                      <span className="mt-2 inline-flex rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] font-medium text-zinc-700">
                        {post.categoryName}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t border-zinc-200/80 pt-3">
                    <Link href={`/admin/blog/${post.id}/edit`} className="flex-1">
                      <Button variant="outline" className="min-h-10 w-full text-xs">
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </Button>
                    </Link>

                    {post.status !== "PUBLISHED" ? (
                      <Button
                        variant="emerald"
                        className="min-h-10 flex-1 text-xs"
                        disabled={isBusy}
                        onClick={() => handleTransition(post, "PUBLISHED")}
                      >
                        {isBusy ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Send className="h-3.5 w-3.5" />
                        )}
                        <span>Terbitkan</span>
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        className="min-h-10 flex-1 text-xs"
                        disabled={isBusy}
                        onClick={() => handleTransition(post, "ARCHIVED")}
                      >
                        {isBusy ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Archive className="h-3.5 w-3.5" />
                        )}
                        <span>Arsipkan</span>
                      </Button>
                    )}

                    {post.status === "PUBLISHED" && (
                      <Link
                        href={`/blog/${post.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full"
                      >
                        <Button variant="ghost" className="min-h-10 w-full text-xs">
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>Lihat di Portal Publik</span>
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
