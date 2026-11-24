"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { BlogStatus } from "@prisma/client";
import {
  AlertCircle,
  Archive,
  Check,
  CheckCircle2,
  ChevronDown,
  Eye,
  FileText,
  ImagePlus,
  Loader2,
  Save,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react";
import { slugifyBlogTitle, BLOG_SLUG_REGEX } from "@/lib/validations/blog";
import {
  createBlogPostAction,
  updateBlogPostAction,
} from "@/actions/blog-actions";
import { SafeMarkdownRenderer } from "@/components/blog/safe-markdown-renderer";
import { RichTextEditor } from "@/components/admin/blog/rich-text-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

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

type EditorView = "editor" | "preview";

const MAX_CLIENT_BYTES = 2 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

function CategoryDropdown({
  value,
  categories,
  disabled,
  onChange,
}: {
  value: string;
  categories: Array<{ id: string; name: string }>;
  disabled: boolean;
  onChange: (next: string) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const options = React.useMemo(
    () => [
      { value: "", label: "Umum / Lintas Layanan" },
      ...categories.map((c) => ({ value: c.id, label: c.name })),
    ],
    [categories]
  );

  const selectedLabel =
    options.find((opt) => opt.value === value)?.label ?? options[0].label;

  React.useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleScroll = (event: Event) => {
      if (
        containerRef.current &&
        event.target instanceof Node &&
        containerRef.current.contains(event.target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("scroll", handleScroll, {
      passive: true,
      capture: true,
    });
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("scroll", handleScroll, true);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        id="blog-category"
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "squircle-md flex h-12 w-full items-center justify-between gap-2 border bg-white px-4 text-left text-sm font-medium text-[#18201D] transition-colors focus:outline-none focus-visible:border-[#1B614B] focus-visible:ring-1 focus-visible:ring-[#1B614B] disabled:opacity-50",
          open ? "border-[#1B614B]" : "border-[#DCE4DF] hover:border-[#1B614B]"
        )}
      >
        <span className="truncate">{selectedLabel}</span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "h-4 w-4 shrink-0 text-[#4A5550] transition-transform duration-200 ease-out",
            open && "rotate-180 text-[#1B614B]"
          )}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label="Pilih kategori buletin"
          className="squircle-md absolute left-0 top-[calc(100%+6px)] z-30 max-h-64 w-full overflow-y-auto overflow-x-hidden overscroll-contain border border-[#DCE4DF] bg-white p-1.5 shadow-[0_10px_28px_-4px_rgba(14,38,30,0.14)]"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li
                key={opt.value || "ALL"}
                role="option"
                aria-selected={isSelected}
                className="w-full max-w-none"
              >
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={cn(
                    "squircle-sm flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left text-sm font-medium transition-colors",
                    isSelected
                      ? "bg-[#E7EFEA] font-semibold text-[#14362B]"
                      : "text-[#18201D] hover:bg-[#F4F7F5]"
                  )}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && (
                    <Check
                      className="h-4 w-4 shrink-0 text-[#1B614B]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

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
      `## Situasi Terkini di Kabupaten Cirebon\n\nTuliskan informasi edukasi warga, kabar perbaikan layanan, atau imbauan resmi Pemerintah Kabupaten Cirebon di sini.\n\n### Langkah yang Dianjurkan\n- Menjaga kebersihan lingkungan sekitar rumah dan saluran air.\n- Melaporkan temuan kerusakan atau potensi wabah melalui portal Civic Care.\n- Menghubungi Puskesmas kecamatan setempat bila mengalami gejala.`
  );
  const [categoryId, setCategoryId] = React.useState(
    initialData?.categoryId ?? ""
  );
  const [editorView, setEditorView] = React.useState<EditorView>("editor");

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
      setErrorMsg("Ukuran gambar sampul maksimal adalah 2 MB.");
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
      return "Isi artikel buletin minimal 50 karakter.";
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
      setErrorMsg(result.error ?? "Gagal menyimpan buletin.");
      return;
    }

    setSuccessMsg(result.message ?? "Buletin berhasil disimpan.");
    router.push("/admin/blog");
    router.refresh();
  };

  const isBusy = submittingStatus !== null;

  return (
    <div className="space-y-10">
      {errorMsg && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" aria-hidden="true" />
          <AlertDescription>{errorMsg}</AlertDescription>
        </Alert>
      )}

      {successMsg && (
        <Alert variant="success">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          <AlertDescription>{successMsg}</AlertDescription>
        </Alert>
      )}

      {/* Section 1: Metadata & Cover Image */}
      <section className="space-y-6 border-t border-[#DCE4DF] pt-8">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#18201D]">
            Informasi &amp; Sampul Buletin
          </h2>
          <p className="mt-1.5 max-w-[58ch] text-base text-[#4A5550]">
            Lengkapi judul, tautan artikel, kategori terkait, dan gambar sampul.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label
                  htmlFor="blog-title"
                  className="text-sm font-semibold text-[#18201D]"
                >
                  Judul Buletin <span className="text-[#DC2626]">*</span>
                </Label>
                <span className="text-sm tabular-nums text-[#6B7671]">
                  {title.trim().length}/150
                </span>
              </div>
              <Input
                id="blog-title"
                value={title}
                disabled={isBusy}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Panduan Pemberantasan Sarang Nyamuk 3M Plus di Musim Hujan"
                className="text-base sm:text-sm"
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label
                  htmlFor="blog-category"
                  className="text-sm font-semibold text-[#18201D]"
                >
                  Kategori Layanan
                </Label>
                <CategoryDropdown
                  value={categoryId}
                  categories={categories}
                  disabled={isBusy}
                  onChange={setCategoryId}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Label
                    htmlFor="blog-slug"
                    className="text-sm font-semibold text-[#18201D]"
                  >
                    Tautan Slug <span className="text-[#DC2626]">*</span>
                  </Label>
                  <button
                    type="button"
                    disabled={isBusy || !title.trim()}
                    onClick={() => {
                      setSlug(slugifyBlogTitle(title));
                      setSlugTouched(false);
                    }}
                    className="civic-link-underline-tight inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B614B] hover:text-[#144B3A] disabled:opacity-50"
                  >
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    <span>Dari judul</span>
                  </button>
                </div>
                <div className="squircle-md flex h-12 items-center overflow-hidden border border-[#DCE4DF] bg-white transition-colors focus-within:border-[#1B614B] focus-within:ring-1 focus-within:ring-[#1B614B]">
                  <span className="flex h-full select-none items-center border-r border-[#EEF2EF] bg-[#FAFBF9] px-3 font-mono text-xs text-[#6B7671]">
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
                    placeholder="panduan-psn-3m-plus"
                    className="h-full w-full bg-white px-3 font-mono text-sm text-[#18201D] placeholder:text-[#4A5550]/65 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label
                  htmlFor="blog-excerpt"
                  className="text-sm font-semibold text-[#18201D]"
                >
                  Ringkasan Singkat <span className="text-[#DC2626]">*</span>
                </Label>
                <span className="text-sm tabular-nums text-[#6B7671]">
                  {excerpt.trim().length}/300
                </span>
              </div>
              <Textarea
                id="blog-excerpt"
                rows={3}
                value={excerpt}
                disabled={isBusy}
                onChange={(e) => setExcerpt(e.target.value)}
                className="min-h-[100px] text-base sm:text-sm"
                placeholder="Ringkasan 1-2 kalimat yang tampil pada kartu buletin di beranda dan halaman publik..."
              />
            </div>
          </div>

          {/* Right Column: Cover Image */}
          <div className="space-y-2 lg:col-span-5">
            <Label className="text-sm font-semibold text-[#18201D]">
              Gambar Sampul{" "}
              <span className="font-normal text-[#6B7671]">(Opsional)</span>
            </Label>

            {coverPreviewUrl ? (
              <div className="space-y-3">
                <div className="squircle-md aspect-[16/10] w-full overflow-hidden bg-[#F4F7F5] ring-1 ring-[#DCE4DF]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverPreviewUrl}
                    alt="Pratinjau sampul buletin"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                  <span className="truncate font-medium text-[#4A5550]">
                    {coverFile ? coverFile.name : "Sampul tersimpan"}
                  </span>
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => fileInputRef.current?.click()}
                      className="civic-link-underline-tight inline-flex items-center gap-1.5 font-semibold text-[#1B614B] hover:text-[#144B3A]"
                    >
                      <ImagePlus className="h-4 w-4" aria-hidden="true" />
                      <span>Ganti</span>
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={handleClearCover}
                      className="civic-link-underline-tight inline-flex items-center gap-1.5 font-semibold text-[#B91C1C] hover:text-[#991B1B]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                type="button"
                disabled={isBusy}
                onClick={() => fileInputRef.current?.click()}
                className="squircle-md flex aspect-[16/10] w-full flex-col items-center justify-center gap-2 border border-dashed border-[#CBD5CE] bg-[#F8FAF8] px-6 text-center transition-colors hover:border-[#1B614B] hover:bg-[#E7EFEA]/35"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#1B614B] ring-1 ring-[#DCE4DF]">
                  <ImagePlus className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-sm font-semibold text-[#18201D]">
                  Unggah gambar sampul buletin
                </span>
                <span className="text-sm text-[#4A5550]">
                  Format JPG, PNG, atau WEBP maksimal 2 MB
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
        </div>
      </section>

      {/* Section 2: Visual WYSIWYG Rich Text Editor (Word-Like Toolbar) */}
      <section className="space-y-5 border-t border-[#DCE4DF] pt-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#18201D]">
              Isi Artikel Buletin
            </h2>
            <p className="mt-1.5 max-w-[58ch] text-base text-[#4A5550]">
              Tulis dan format artikel langsung seperti pengolah kata tanpa kode
              manual.
            </p>
          </div>

          {/* Apple-Style Segmented Mode Switcher */}
          <div
            role="tablist"
            aria-label="Mode tampilan artikel"
            className="flex w-full items-center gap-1 rounded-full border border-[#DCE4DF] bg-[#F4F7F5] p-1 sm:inline-flex sm:w-fit"
          >
            <button
              type="button"
              role="tab"
              aria-selected={editorView === "editor"}
              onClick={() => setEditorView("editor")}
              className={cn(
                "inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-full px-4 text-sm transition-colors sm:flex-none",
                editorView === "editor"
                  ? "bg-white font-semibold text-[#14362B] shadow-[0_1px_3px_rgba(14,38,30,0.10)]"
                  : "font-medium text-[#4A5550] hover:text-[#18201D]"
              )}
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Editor</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={editorView === "preview"}
              onClick={() => setEditorView("preview")}
              className={cn(
                "inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-full px-4 text-sm transition-colors sm:flex-none",
                editorView === "preview"
                  ? "bg-white font-semibold text-[#14362B] shadow-[0_1px_3px_rgba(14,38,30,0.10)]"
                  : "font-medium text-[#4A5550] hover:text-[#18201D]"
              )}
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Pratinjau Publik</span>
            </button>
          </div>
        </div>

        {/* Keep RichTextEditor mounted so undo history & cursor stay intact when toggling preview */}
        <div className={editorView === "editor" ? "block" : "hidden"}>
          <RichTextEditor
            initialMarkdown={content}
            disabled={isBusy}
            onChange={setContent}
          />
        </div>

        {editorView === "preview" && (
          <div className="squircle-lg min-h-[420px] border border-[#DCE4DF] bg-white p-6 sm:p-8">
            {content.trim() ? (
              <SafeMarkdownRenderer content={content} />
            ) : (
              <p className="text-sm text-[#6B7671]">
                Belum ada konten untuk dipratinjau.
              </p>
            )}
          </div>
        )}
      </section>

      {/* Section 3: Clean Action Footer Strip */}
      <div className="flex flex-col-reverse justify-between gap-3 border-t border-[#DCE4DF] pt-6 sm:flex-row sm:items-center">
        <Link href="/admin/blog">
          <Button
            type="button"
            variant="outline"
            disabled={isBusy}
            className="min-h-11 w-full border-[#DCE4DF] bg-white px-6 text-sm text-[#18201D] hover:border-[#C5D6CC] hover:bg-[#F4F7F5] sm:w-auto"
          >
            Batal
          </Button>
        </Link>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          {mode === "edit" && initialData?.status !== "ARCHIVED" && (
            <Button
              type="button"
              variant="outline"
              disabled={isBusy}
              onClick={() => submitWithStatus("ARCHIVED")}
              className="min-h-11 border-[#DCE4DF] bg-white px-5 text-sm text-[#18201D] hover:border-[#C5D6CC] hover:bg-[#F4F7F5]"
            >
              {submittingStatus === "ARCHIVED" ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Archive className="h-4 w-4" aria-hidden="true" />
              )}
              <span>Arsipkan</span>
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            disabled={isBusy}
            onClick={() => submitWithStatus("DRAFT")}
            className="min-h-11 border-[#DCE4DF] bg-white px-5 text-sm text-[#18201D] hover:border-[#C5D6CC] hover:bg-[#F4F7F5]"
          >
            {submittingStatus === "DRAFT" ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            <span>Simpan Draf</span>
          </Button>

          <Button
            type="button"
            variant="default"
            disabled={isBusy}
            onClick={() => submitWithStatus("PUBLISHED")}
            className="min-h-11 px-6 text-sm"
          >
            {submittingStatus === "PUBLISHED" ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {mode === "edit" && initialData?.status === "PUBLISHED"
                ? "Simpan & Terbitkan"
                : "Terbitkan Buletin"}
            </span>
          </Button>
        </div>
      </div>
    </div>
  );
}
