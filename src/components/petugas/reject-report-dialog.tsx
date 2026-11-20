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
        result.message ?? "Laporan telah ditolak dan dicatat ke Audit Log."
      );
    });
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !isPending && onOpenChange(next)}>
      <DialogContent onClose={() => !isPending && onOpenChange(false)}>
        <DialogHeader>
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 font-mono text-[11px] font-medium text-rose-700">
              {ticketNumber}
            </span>
            <span className="font-mono text-[11px] text-zinc-500">
              SUBMITTED → REJECTED
            </span>
          </div>
          <DialogTitle>Tolak Laporan Kasus</DialogTitle>
          <DialogDescription>
            Berikan alasan penolakan yang jelas dan objektif. Catatan ini tampil
            di lini masa warga dan tercatat permanen di Audit Log.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 flex items-start gap-2.5 rounded-md border border-rose-200 bg-rose-50/70 p-3 text-xs text-rose-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <p>
            <strong>Perhatian Status Final:</strong> Tiket berstatus{" "}
            <span className="font-mono">REJECTED</span> bersifat permanen dan
            tidak dapat dibuka kembali.
          </p>
        </div>

        {serverError && (
          <Alert variant="destructive" className="mt-3">
            <XCircle className="h-4 w-4" />
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>
        )}

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-4 space-y-3"
          noValidate
        >
          <input type="hidden" {...register("reportId")} />

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label
                htmlFor="rejectionReason"
                className="text-xs font-medium text-zinc-700"
              >
                Alasan Penolakan <span className="text-rose-600">*</span>
              </Label>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  charCount >= 15 ? "text-emerald-600" : "text-zinc-500"
                }`}
              >
                {charCount} / min 15 karakter
              </span>
            </div>
            <Textarea
              id="rejectionReason"
              rows={4}
              disabled={isPending}
              placeholder="Contoh: Laporan merupakan properti privat atau duplikat dari tiket #CC-... yang sudah ditangani tim surveilans."
              {...register("rejectionReason")}
            />
            {errors.rejectionReason && (
              <p className="text-xs font-medium text-rose-600">
                {errors.rejectionReason.message}
              </p>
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
              variant="destructive"
              disabled={isPending}
              className="min-h-11 sm:min-h-9"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Memproses Penolakan...</span>
                </>
              ) : (
                <span>Konfirmasi Tolak Laporan</span>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
