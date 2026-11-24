"use client";

import * as React from "react";
import {
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Trash2,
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
import { cn } from "@/lib/utils";

const MAX_SIZE_BYTES = 2 * 1024 * 1024;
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
      setFileError("Format file tidak didukung. Gunakan JPG, PNG, atau WEBP.");
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setSelectedFile(null);
      setFileError("Ukuran file maksimal adalah 2 MB.");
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
          "Catatan penanganan wajib diisi minimal 15 karakter."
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
        setServerError(result.error ?? "Gagal menyelesaikan laporan.");
        return;
      }
      onOpenChange(false);
      onSuccess(
        result.message ??
          "Laporan selesai ditangani dan bukti foto berhasil tersimpan."
      );
    });
  };

  const noteCharCount = resolutionNote.trim().length;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => !isPending && onOpenChange(next)}
      maxWidthClass="max-w-2xl"
      mobileFullscreen
    >
      <DialogContent
        onClose={() => !isPending && onOpenChange(false)}
        mobileFullscreen
        className="flex flex-col p-0 sm:block sm:p-0"
      >
        <form
          onSubmit={handleSubmit}
          className="flex min-h-full flex-col justify-between"
          noValidate
        >
          <div className="space-y-5 px-6 py-6 sm:px-7">
            {/* Editorial Inset Header Band (Matches Landing Page Ticket Modal) */}
            <DialogHeader className="border-b border-[#DCE4DF] pb-4">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-mono font-bold tabular-nums text-[#14362B]">
                  {ticketNumber}
                </span>
                <span aria-hidden="true" className="text-[#9AA8A1]">
                  ·
                </span>
                <span className="font-semibold text-[#1B614B]">
                  Penyelesaian Lapangan
                </span>
              </div>
              <DialogTitle className="text-2xl text-[#18201D]">
                Selesaikan &amp; Unggah Bukti
              </DialogTitle>
              <DialogDescription className="text-[15px] leading-[1.6] text-[#4A5550]">
                Unggah foto hasil penanganan lapangan beserta catatan evaluasi
                untuk menutup laporan ini.
              </DialogDescription>
            </DialogHeader>

            {/* Spacious Form Body */}
            <div className="space-y-5">
              {serverError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" aria-hidden="true" />
                  <AlertDescription>{serverError}</AlertDescription>
                </Alert>
              )}

              {/* Resolution Photo Dropzone */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Label className="text-sm font-semibold text-[#18201D]">
                    Foto Hasil Perbaikan{" "}
                    <span className="text-[#DC2626]">*</span>
                  </Label>
                  <span className="text-sm font-medium tabular-nums text-[#4A5550]">
                    {selectedFile
                      ? `${formatFileSizeMB(selectedFile.size)} / 2.00 MB`
                      : "JPG, PNG, WEBP (Maks 2 MB)"}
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
                  <div className="space-y-2.5">
                    <div className="squircle-md aspect-[16/9] w-full overflow-hidden bg-[#F4F7F5] ring-1 ring-[#1B614B]/30">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={previewUrl}
                        alt="Pratinjau foto bukti penyelesaian"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="truncate font-medium text-[#18201D]">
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
                        className="civic-link-underline-tight inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#B91C1C] transition-colors hover:text-[#991B1B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <label
                    htmlFor="resolutionImageInput"
                    className={cn(
                      "squircle-md flex cursor-pointer flex-col items-center justify-center border border-dashed px-5 py-7 text-center transition-colors",
                      fileError
                        ? "border-[#FCA5A5] bg-[#FEF2F2]/60"
                        : "border-[#CBD5CE] bg-[#F8FAF8] hover:border-[#1B614B] hover:bg-[#E7EFEA]/35"
                    )}
                  >
                    <span className="mb-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#1B614B] ring-1 ring-[#DCE4DF]">
                      <ImagePlus className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <p className="text-sm font-semibold text-[#18201D]">
                      Pilih foto hasil perbaikan dari perangkat
                    </p>
                    <p className="mt-1 text-sm text-[#4A5550]">
                      Format JPG, PNG, atau WEBP maksimal 2 MB
                    </p>
                  </label>
                )}

                {fileError && (
                  <p className="text-sm font-medium text-[#B91C1C]">
                    {fileError}
                  </p>
                )}
              </div>

              {/* Resolution Note */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Label
                    htmlFor="resolutionNote"
                    className="text-sm font-semibold text-[#18201D]"
                  >
                    Catatan Penyelesaian{" "}
                    <span className="text-[#DC2626]">*</span>
                  </Label>
                  <span
                    className={`text-sm font-medium tabular-nums ${
                      noteCharCount >= 15 ? "text-[#1B614B]" : "text-[#6B7671]"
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
                  className="min-h-[116px] text-base sm:text-sm"
                  placeholder="Contoh: Pembersihan saluran dan pengangkutan sampah selesai dilakukan bersama tim lapangan."
                />
                {noteError && (
                  <p className="text-sm font-medium text-[#B91C1C]">
                    {noteError}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Symmetrical Full-Bleed Modal Footer */}
          <DialogFooter className="pb-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:py-4">
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => onOpenChange(false)}
              className="min-h-11 border-[#DCE4DF] bg-white px-6 text-sm text-[#18201D] hover:border-[#C5D6CC] hover:bg-[#F4F7F5]"
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="default"
              disabled={isPending}
              className="min-h-11 px-6 text-sm"
            >
              {isPending ? (
                <>
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                  <span>Menyimpan Bukti...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Tandai Selesai</span>
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
