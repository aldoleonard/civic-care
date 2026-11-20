"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { BlogStatus } from "@prisma/client";
import {
  AlertCircle,
  Archive,
  CheckCircle2,
  Eye,
  FileText,
  ImagePlus,
  Loader2,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { slugifyBlogTitle, BLOG_SLUG_REGEX } from "@/lib/validations/blog";
import {
  createBlogPostAction,
  updateBlogPostAction,
} from "@/actions/blog-actions";
import { SafeMarkdownRenderer } from "@/components/blog/safe-markdown-renderer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export interface BlogEditorInitialData {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImageUrl: string | null;
  categoryId: string | null;
  status: BlogStatus;
}

export interface BlogEditorFormProps {
  mode: "create" | "edit";
  initialData?: BlogEditorInitialData;
  categories: Array<{ id: string; name: string }>;
}

const MAX_CLIENT_BYTES = 2 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export function BlogEditorForm({
  mode,
  initialData,
  categories,
}: BlogEditorFormProps) {
  const router = useRouter();
  const [title, setTitle] = React.useState(initialData?.title ?? "");
  const [slug, setSlug] = React.useState(initialData?.slug ?? "");
  const [slugTouched, setSlugTouched] = React.useState(mode === "edit");
  const [excerpt, setExcerpt] = React.useState(initialData?.excerpt ?? "");
  const [content, setContent] = React.useState(
    initialData?.content ??
      `## Situasi Terkini di Kabupaten Cirebon\n\nTuliskan informasi pencegahan penyakit, langkah edukasi warga, atau imbauan resmi Dinas Kesehatan Kabupaten Cirebon di sini.\n\n### Langkah Pencegahan yang Dianjurkan\n- Menjaga kebersihan lingkungan sekitar rumah dan saluran air.\n- Segera melaporkan temuan potensi wabah melalui portal CivicCare.\n- Menghubungi Puskesmas kecamatan setempat bila mengalami gejala.`
  );
  const [categoryId, setCategoryId] = React.useState(
    initialData?.categoryId ?? ""
  );

  const [coverFile, setCoverFile] = React.useState<File | null>(null);
  const [coverPreviewUrl, setCoverPreviewUrl] = React.useState<string | null>(
    initialData?.coverImageUrl ?? null
  );
  const [removeCover, setRemoveCover] = React.useState(false);

  const [submittingStatus, setSubmittingStatus] =
    React.useState<BlogStatus | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [successMsg, setSuccessMsg] = React.useState<string | null>(null);

  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    if (!slugTouched && mode === "create") {
      setSlug(slugifyBlogTitle(title));
    }
  }, [title, slugTouched, mode]);

  React.useEffect(() => {
    return () => {
      if (coverPreviewUrl && coverPreviewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(coverPreviewUrl);
      }
    };
  }, [coverPreviewUrl]);

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      setErrorMsg("Format gambar sampul harus JPG, PNG, atau WEBP.");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_CLIENT_BYTES) {
      setErrorMsg("Ukuran gambar sampul maksimal adalah 2MB.");
      e.target.value = "";
      return;
    }

    if (coverPreviewUrl && coverPreviewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(coverPreviewUrl);
    }

    setCoverFile(file);
    setCoverPreviewUrl(URL.createObjectURL(file));
    setRemoveCover(false);
  };

  const handleClearCover = () => {
    if (coverPreviewUrl && coverPreviewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(coverPreviewUrl);
    }
    setCoverFile(null);
    setCoverPreviewUrl(null);
    setRemoveCover(true);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const validateClient = (): string | null => {
    if (title.trim().length < 10 || title.trim().length > 150) {
      return "Judul buletin harus antara 10 hingga 150 karakter.";
    }
    const cleanSlug = slug.trim().toLowerCase();
    if (!BLOG_SLUG_REGEX.test(cleanSlug) || cleanSlug.length < 3) {
      return "Slug URL harus huruf kecil, angka, dan tanda hubung tunggal (minimal 3 karakter).";
    }
    if (excerpt.trim().length < 20 || excerpt.trim().length > 300) {
      return "Ringkasan buletin harus antara 20 hingga 300 karakter.";
    }
    if (content.trim().length < 50) {
      return "Konten Markdown buletin minimal 50 karakter.";
    }
    return null;
  };

  const submitWithStatus = async (targetStatus: BlogStatus) => {
    setErrorMsg(null);
    setSuccessMsg(null);

    const clientError = validateClient();
    if (clientError) {
      setErrorMsg(clientError);
      return;
    }

    setSubmittingStatus(targetStatus);

    const formData = new FormData();
    formData.set("title", title.trim());
    formData.set("slug", slug.trim().toLowerCase());
    formData.set("excerpt", excerpt.trim());
    formData.set("content", content.trim());
    formData.set("categoryId", categoryId);
    formData.set("status", targetStatus);
    if (removeCover) {
      formData.set("removeCover", "true");
    }
    if (coverFile) {
      formData.set("coverImage", coverFile);
    }

    const result =
      mode === "edit" && initialData
        ? await updateBlogPostAction(initialData.id, formData)
        : await createBlogPostAction(formData);

    setSubmittingStatus(null);

    if (!result.success) {
      setErrorMsg(result.error ?? "Gagal menyimpan buletin kesehatan.");
      return;
    }

    setSuccessMsg(result.message ?? "Buletin berhasil disimpan.");
    router.push("/admin/blog");
    router.refresh();
  };

  const isBusy = submittingStatus !== null;

  return (
    <div className="space-y-5">
      {errorMsg && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{errorMsg}</AlertDescription>
        </Alert>
      )}

      {successMsg && (
        <Alert variant="success">
          <CheckCircle2 className="h-4 w-4" />
          <AlertDescription>{successMsg}</AlertDescription>
        </Alert>
      )}

      {/* Metadata Card */}
      <Card>
        <CardHeader className="border-b border-zinc-200/80 pb-3.5">
          <CardTitle>Informasi &amp; Metadata Buletin</CardTitle>
          <CardDescription>
            Lengkapi judul, slug URL permanen, kategori penyakit terkait, dan
            gambar sampul resmi.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="space-y-1.5 lg:col-span-7">
              <Label htmlFor="blog-title" className="text-xs font-medium text-zinc-700">
                Judul Buletin <span className="text-rose-600">*</span>
              </Label>
              <Input
                id="blog-title"
                value={title}
                disabled={isBusy}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Panduan Pemberantasan Sarang Nyamuk 3M Plus di Musim Hujan"
              />
              <p className="font-mono text-[11px] text-zinc-400">
                {title.trim().length}/150 karakter (min. 10)
              </p>
            </div>

            <div className="space-y-1.5 lg:col-span-5">
              <Label htmlFor="blog-category" className="text-xs font-medium text-zinc-700">
                Kategori Penyakit Terkait (Opsional)
              </Label>
              <select
                id="blog-category"
                value={categoryId}
                disabled={isBusy}
                onChange={(e) => setCategoryId(e.target.value)}
                className="flex h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm text-zinc-900 focus-visible:border-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700/20"
              >
                <option value="">Umum / Lintas Penyakit</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="blog-slug" className="text-xs font-medium text-zinc-700">
                Slug URL Permanen <span className="text-rose-600">*</span>
              </Label>
              <button
                type="button"
                disabled={isBusy || !title.trim()}
                onClick={() => {
                  setSlug(slugifyBlogTitle(title));
                  setSlugTouched(false);
                }}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-700 hover:underline disabled:opacity-50"
              >
                <Sparkles className="h-3 w-3" />
                Buat otomatis dari judul
              </button>
            </div>
            <div className="flex items-center rounded-md border border-zinc-200 bg-zinc-50 focus-within:border-teal-700 focus-within:ring-2 focus-within:ring-teal-700/20">
              <span className="select-none border-r border-zinc-200 px-3 py-2 font-mono text-xs text-zinc-500">
                /blog/
              </span>
              <input
                id="blog-slug"
                type="text"
                value={slug}
                disabled={isBusy}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value.toLowerCase());
                }}
                placeholder="panduan-psn-3m-plus-cirebon"
                className="h-9 w-full bg-white px-3 font-mono text-xs text-zinc-900 focus:outline-none"
              />
            </div>
            <p className="text-[11px] text-zinc-500">
              Hanya huruf kecil (a–z), angka (0–9), dan tanda hubung (-).
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="blog-excerpt" className="text-xs font-medium text-zinc-700">
              Ringkasan Singkat (Excerpt) <span className="text-rose-600">*</span>
            </Label>
            <Textarea
              id="blog-excerpt"
              rows={2}
              value={excerpt}
              disabled={isBusy}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Ringkasan 1–2 kalimat yang tampil pada kartu buletin di beranda dan direktori /blog..."
            />
            <p className="font-mono text-[11px] text-zinc-400">
              {excerpt.trim().length}/300 karakter (min. 20)
            </p>
          </div>

          {/* Cover Image Upload */}
          <div className="space-y-2">
            <Label className="text-xs font-medium text-zinc-700">
              Gambar Sampul (Opsional, maks. 2MB • JPG/PNG/WEBP)
            </Label>

            {coverPreviewUrl ? (
              <div className="relative overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={coverPreviewUrl}
                  alt="Pratinjau sampul buletin"
                  className="h-48 w-full object-cover sm:h-56"
                />
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 bg-white px-3 py-2 text-xs">
                  <span className="truncate font-mono text-[11px] text-zinc-500">
                    {coverFile ? coverFile.name : "Sampul tersimpan"}
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isBusy}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <ImagePlus className="h-3.5 w-3.5" />
                      <span>Ganti</span>
                    </Button>
                    <Button
                      type="button"
                      variant="destructiveOutline"
                      size="sm"
                      disabled={isBusy}
                      onClick={handleClearCover}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Hapus</span>
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                type="button"
                disabled={isBusy}
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-zinc-300 bg-zinc-50/70 px-4 py-6 text-center transition-colors hover:border-teal-700/60 hover:bg-zinc-50"
              >
                <ImagePlus className="h-5 w-5 text-zinc-400" />
                <span className="text-xs font-medium text-zinc-700">
                  Klik untuk unggah gambar sampul buletin
                </span>
                <span className="text-[11px] text-zinc-500">
                  Format JPG, PNG, atau WEBP • Maksimal 2MB • Disimpan lokal aman
                </span>
              </button>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleCoverChange}
              className="hidden"
            />
          </div>
        </CardContent>
      </Card>

      {/* Split / Tabbed XSS-Safe Markdown Editor Card */}
      <Card>
        <CardHeader className="border-b border-zinc-200/80 pb-3.5">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <CardTitle>Konten Artikel (Markdown Anti-XSS)</CardTitle>
              <CardDescription>
                Gunakan sintaks Markdown standar (`##`, `###`, `-`, `**tebal**`,
                `&gt; kutipan`). HTML mentah tidak akan dieksekusi.
              </CardDescription>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-[11px] font-medium text-teal-800">
              <ShieldCheck className="h-3.5 w-3.5" />
              Anti-XSS SafeMarkdown
            </span>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          <Tabs defaultValue="split" className="w-full">
            <TabsList className="mb-3 bg-zinc-100">
              <TabsTrigger value="split" className="hidden text-xs lg:inline-flex">
                Tampilan Pisah
              </TabsTrigger>
              <TabsTrigger value="write" className="text-xs">
                <FileText className="mr-1.5 h-3.5 w-3.5" />
                Tulis Markdown
              </TabsTrigger>
              <TabsTrigger value="preview" className="text-xs">
                <Eye className="mr-1.5 h-3.5 w-3.5" />
                Pratinjau Aman
              </TabsTrigger>
            </TabsList>

            <TabsContent value="split" className="mt-0">
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="blog-content-split"
                    className="text-xs font-medium text-zinc-600"
                  >
                    Editor Markdown
                  </Label>
                  <Textarea
                    id="blog-content-split"
                    rows={16}
                    disabled={isBusy}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="min-h-[360px] font-mono text-xs leading-relaxed"
                    placeholder="Tulis isi buletin dalam format Markdown..."
                  />
                  <p className="font-mono text-[11px] text-zinc-400">
                    {content.trim().length}/20.000 karakter (min. 50)
                  </p>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-zinc-600">
                    Pratinjau Langsung (SafeMarkdownRenderer)
                  </p>
                  <div className="min-h-[360px] max-h-[460px] overflow-y-auto rounded-md border border-zinc-200 bg-zinc-50/50 p-4">
                    {content.trim() ? (
                      <SafeMarkdownRenderer content={content} />
                    ) : (
                      <p className="text-xs text-zinc-400">
                        Pratinjau artikel akan muncul di sini saat Anda mengetik.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="write" className="mt-0 space-y-1.5">
              <Textarea
                rows={16}
                disabled={isBusy}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-[360px] font-mono text-xs leading-relaxed"
                placeholder="Tulis isi buletin dalam format Markdown..."
              />
              <p className="font-mono text-[11px] text-zinc-400">
                {content.trim().length}/20.000 karakter (min. 50)
              </p>
            </TabsContent>

            <TabsContent value="preview" className="mt-0">
              <div className="min-h-[360px] rounded-md border border-zinc-200 bg-white p-5">
                {content.trim() ? (
                  <SafeMarkdownRenderer content={content} />
                ) : (
                  <p className="text-xs text-zinc-400">
                    Belum ada konten untuk dipratinjau.
                  </p>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Action Footer */}
      <div className="flex flex-col-reverse justify-between gap-3 rounded-lg border border-zinc-200 bg-white p-4 sm:flex-row sm:items-center">
        <Link href="/admin/blog">
          <Button type="button" variant="outline" disabled={isBusy} className="w-full sm:w-auto">
            Kembali ke Daftar
          </Button>
        </Link>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          {mode === "edit" && initialData?.status !== "ARCHIVED" && (
            <Button
              type="button"
              variant="outline"
              disabled={isBusy}
              onClick={() => submitWithStatus("ARCHIVED")}
              className="min-h-10 sm:min-h-9"
            >
              {submittingStatus === "ARCHIVED" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Archive className="h-4 w-4" />
              )}
              <span>Arsipkan</span>
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            disabled={isBusy}
            onClick={() => submitWithStatus("DRAFT")}
            className="min-h-10 sm:min-h-9"
          >
            {submittingStatus === "DRAFT" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>Simpan sebagai Draf</span>
          </Button>

          <Button
            type="button"
            variant="primary"
            disabled={isBusy}
            onClick={() => submitWithStatus("PUBLISHED")}
            className="min-h-10 sm:min-h-9"
          >
            {submittingStatus === "PUBLISHED" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            <span>
              {mode === "edit" && initialData?.status === "PUBLISHED"
                ? "Simpan Perubahan (Terbit)"
                : "Terbitkan ke Portal Publik"}
            </span>
          </Button>
        </div>
      </div>
    </div>
  );
}
