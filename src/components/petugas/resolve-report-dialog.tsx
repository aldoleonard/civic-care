"use client";

import * as React from "react";
import {
  CheckCircle2,
  ImagePlus,
  Loader2,
  Trash2,
  AlertCircle,
} from "lucide-react";
import { resolveReportSchema } from "@/lib/validations/officer";
import { resolveReportAction } from "@/actions/officer-actions";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";

const MAX_SIZE_BYTES = 2 * 1024 * 1024; // 2MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export interface ResolveReportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reportId: string;
  ticketNumber: string;
  onSuccess: (message: string) => void;
}

function formatFileSizeMB(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ResolveReportDialog({
  open,
  onOpenChange,
  reportId,
  ticketNumber,
  onSuccess,
}: ResolveReportDialogProps) {
  const [resolutionNote, setResolutionNote] = React.useState("");
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [fileError, setFileError] = React.useState<string | null>(null);
  const [noteError, setNoteError] = React.useState<string | null>(null);
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!open) {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      setPreviewUrl(null);
      setSelectedFile(null);
      setResolutionNote("");
      setFileError(null);
      setNoteError(null);
      setServerError(null);
    }
  }, [open, previewUrl]);

  const handleFileChange = (file: File | null) => {
    setFileError(null);
    setServerError(null);

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }

    if (!file) {
      setSelectedFile(null);
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      setSelectedFile(null);
      setFileError("Format file tidak didukung. Gunakan JPG, PNG, atau WEBP");
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setSelectedFile(null);
      setFileError("Ukuran file maksimal adalah 2MB");
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNoteError(null);
    setFileError(null);
    setServerError(null);

    const parsed = resolveReportSchema.safeParse({
      reportId,
      resolutionNote,
    });

    let hasClientError = false;
    if (!parsed.success) {
      setNoteError(
        parsed.error.issues[0]?.message ??
          "Catatan penanganan wajib diisi minimal 15 karakter"
      );
      hasClientError = true;
    }

    if (!selectedFile) {
      setFileError(
        "Foto bukti penanganan wajib diunggah (JPG/PNG/WEBP, maks 2MB)."
      );
      hasClientError = true;
    }

    if (hasClientError || !selectedFile) {
      return;
    }

    const formData = new FormData();
    formData.append("reportId", reportId);
    formData.append("resolutionNote", resolutionNote.trim());
    formData.append("resolutionImage", selectedFile);

    startTransition(async () => {
      const result = await resolveReportAction(formData);
      if (!result.success) {
        setServerError(result.error ?? "Gagal menyelesaikan proyek.");
        return;
      }
      onOpenChange(false);
      onSuccess(
        result.message ?? "Proyek selesai ditangani dan bukti foto tersimpan."
      );
    });
  };

  const noteCharCount = resolutionNote.trim().length;

  return (
    <Dialog open={open} onOpenChange={(next) => !isPending && onOpenChange(next)}>
      <DialogContent onClose={() => !isPending && onOpenChange(false)}>
        <DialogHeader>
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-700">
              {ticketNumber}
            </span>
            <span className="font-mono text-[11px] text-zinc-500">
              IN_PROGRESS → RESOLVED
            </span>
          </div>
          <DialogTitle>Selesaikan Proyek &amp; Unggah Bukti</DialogTitle>
          <DialogDescription>
            Unggah foto dokumentasi hasil penanganan lapangan dan catatan
            evaluasi tindakan untuk menutup proyek secara permanen.
          </DialogDescription>
        </DialogHeader>

        {serverError && (
          <Alert variant="destructive" className="mt-3">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
          {/* Resolution Photo Dropzone */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label className="text-xs font-medium text-zinc-700">
                Foto Bukti Penanganan <span className="text-rose-600">*</span>
              </Label>
              <span className="font-mono text-[11px] tabular-nums text-zinc-500">
                {selectedFile
                  ? `${formatFileSizeMB(selectedFile.size)} / 2.00 MB`
                  : "JPG, PNG, WEBP • Maks 2.00 MB"}
              </span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={isPending}
              onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
              className="sr-only"
              id="resolutionImageInput"
            />

            {previewUrl && selectedFile ? (
              <div className="overflow-hidden rounded-lg border border-emerald-200 bg-white">
                <div className="relative aspect-[16/10] w-full bg-zinc-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt="Pratinjau foto bukti penyelesaian"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-2.5 top-2.5 rounded-md bg-emerald-700/90 px-2 py-0.5 font-mono text-[10px] font-semibold text-white">
                    PRATINJAU BUKTI SELESAI
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-zinc-200/80 bg-zinc-50/80 px-3 py-2 text-xs">
                  <span className="truncate font-medium text-zinc-700">
                    {selectedFile.name}
                  </span>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => {
                      handleFileChange(null);
                      if (fileInputRef.current) {
                        fileInputRef.current.value = "";
                      }
                    }}
                    className="inline-flex min-h-8 shrink-0 items-center gap-1 rounded-md px-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            ) : (
              <label
                htmlFor="resolutionImageInput"
                className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed px-4 py-7 text-center transition-colors ${
                  fileError
                    ? "border-rose-300 bg-rose-50/50"
                    : "border-zinc-300 bg-zinc-50/60 hover:border-teal-600 hover:bg-teal-50/30"
                }`}
              >
                <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-500">
                  <ImagePlus className="h-4 w-4" />
                </div>
                <p className="text-xs font-medium text-zinc-900">
                  Klik untuk memilih foto hasil penanganan lapangan
                </p>
                <p className="mt-1 font-mono text-[11px] text-zinc-500">
                  Format JPG, PNG, WEBP • Maksimal 2.00 MB
                </p>
              </label>
            )}

            {fileError && (
              <p className="text-xs font-medium text-rose-600">{fileError}</p>
            )}
          </div>

          {/* Resolution Note */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label
                htmlFor="resolutionNote"
                className="text-xs font-medium text-zinc-700"
              >
                Catatan Penanganan &amp; Evaluasi{" "}
                <span className="text-rose-600">*</span>
              </Label>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  noteCharCount >= 15 ? "text-emerald-600" : "text-zinc-500"
                }`}
              >
                {noteCharCount} / min 15 karakter
              </span>
            </div>
            <Textarea
              id="resolutionNote"
              rows={4}
              disabled={isPending}
              value={resolutionNote}
              onChange={(e) => {
                setResolutionNote(e.target.value);
                if (noteError) setNoteError(null);
              }}
              placeholder="Contoh: Fogging fokus radius 100m, pengurasan genangan, dan distribusi 60 paket abate telah selesai dilaksanakan bersama kader jumantik."
            />
            {noteError && (
              <p className="text-xs font-medium text-rose-600">{noteError}</p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => onOpenChange(false)}
              className="min-h-11 sm:min-h-9"
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="emerald"
              disabled={isPending}
              className="min-h-11 sm:min-h-9"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Mengunggah &amp; Menyelesaikan...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Tandai Selesai (RESOLVED)</span>
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
