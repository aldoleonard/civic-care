"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, Loader2, XCircle } from "lucide-react";
import {
  rejectReportSchema,
  type RejectReportInput,
} from "@/lib/validations/officer";
import { rejectReportAction } from "@/actions/officer-actions";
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

export interface RejectReportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reportId: string;
  ticketNumber: string;
  onSuccess: (message: string) => void;
}

export function RejectReportDialog({
  open,
  onOpenChange,
  reportId,
  ticketNumber,
  onSuccess,
}: RejectReportDialogProps) {
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<RejectReportInput>({
    resolver: zodResolver(rejectReportSchema),
    defaultValues: {
      reportId,
      rejectionReason: "",
    },
  });

  const reasonValue = watch("rejectionReason") ?? "";
  const charCount = reasonValue.trim().length;

  React.useEffect(() => {
    if (open) {
      setServerError(null);
      reset({ reportId, rejectionReason: "" });
    }
  }, [open, reportId, reset]);

  const onSubmit = (values: RejectReportInput) => {
    setServerError(null);
    startTransition(async () => {
      const result = await rejectReportAction(values);
      if (!result.success) {
        setServerError(result.error ?? "Gagal menolak laporan.");
        return;
      }
      onOpenChange(false);
      onSuccess(
        result.message ?? "Laporan telah ditolak dan dicatat di riwayat."
      );
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => !isPending && onOpenChange(next)}
      maxWidthClass="max-w-xl"
      mobileFullscreen
    >
      <DialogContent
        onClose={() => !isPending && onOpenChange(false)}
        mobileFullscreen
        className="flex flex-col p-0 sm:block sm:p-0"
      >
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex min-h-full flex-col justify-between"
          noValidate
        >
          <input type="hidden" {...register("reportId")} />

          <div className="space-y-5 px-6 py-6 sm:px-7">
            {/* Editorial Inset Header Band (Matches Landing Page Ticket Modal) */}
            <DialogHeader className="border-b border-[#DCE4DF] pb-4">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-mono font-bold tabular-nums text-[#B91C1C]">
                  {ticketNumber}
                </span>
                <span aria-hidden="true" className="text-[#9AA8A1]">
                  ·
                </span>
                <span className="font-semibold text-[#B91C1C]">
                  Penolakan Laporan
                </span>
              </div>
              <DialogTitle className="text-2xl text-[#18201D]">
                Tolak Laporan
              </DialogTitle>
              <DialogDescription className="text-[15px] leading-[1.6] text-[#4A5550]">
                Berikan alasan penolakan yang jelas dan objektif. Catatan ini
                akan terlihat oleh pelapor pada halaman status tiket.
              </DialogDescription>
            </DialogHeader>

            {/* Spacious Form Body */}
            <div className="space-y-5">
              {/* 2-Row Callout Matching "Catatan Petugas" in Ticket Modal */}
              <div className="border-l-2 border-[#DC2626] pl-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[#B91C1C]">
                  <AlertTriangle
                    className="h-4 w-4 shrink-0 text-[#DC2626]"
                    aria-hidden="true"
                  />
                  <span>Tindakan Permanen</span>
                </div>
                <p className="mt-1 max-w-none text-sm leading-[1.55] text-[#4A5550]">
                  Laporan yang ditolak akan ditutup dan tidak dapat dibuka
                  kembali.
                </p>
              </div>

              {serverError && (
                <Alert variant="destructive">
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                  <AlertDescription>{serverError}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Label
                    htmlFor="rejectionReason"
                    className="text-sm font-semibold text-[#18201D]"
                  >
                    Alasan Penolakan <span className="text-[#DC2626]">*</span>
                  </Label>
                  <span
                    className={`text-sm font-medium tabular-nums ${
                      charCount >= 15 ? "text-[#1B614B]" : "text-[#6B7671]"
                    }`}
                  >
                    {charCount} / min 15 karakter
                  </span>
                </div>
                <Textarea
                  id="rejectionReason"
                  rows={4}
                  disabled={isPending}
                  className="min-h-[124px] text-base focus-visible:border-[#DC2626] focus-visible:ring-[#DC2626] sm:text-sm"
                  placeholder="Contoh: Laporan merupakan duplikat dari tiket lain yang sedang ditangani petugas di lokasi yang sama."
                  {...register("rejectionReason")}
                />
                {errors.rejectionReason && (
                  <p className="text-sm font-medium text-[#B91C1C]">
                    {errors.rejectionReason.message}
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
              variant="destructive"
              disabled={isPending}
              className="min-h-11 px-6 text-sm"
            >
              {isPending ? (
                <>
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                  <span>Memproses...</span>
                </>
              ) : (
                <span>Konfirmasi Tolak</span>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
