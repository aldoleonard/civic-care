"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { PriorityLevel } from "@prisma/client";
import { AlertCircle, CalendarClock, Loader2, ShieldCheck } from "lucide-react";
import {
  verifyReportSchema,
  type VerifyReportInput,
} from "@/lib/validations/officer";
import { verifyReportAction } from "@/actions/officer-actions";
import { PRIORITY_LEVEL_CONFIG } from "@/lib/status-meta";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";

export interface VerifyTriageDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reportId: string;
  ticketNumber: string;
  initialPriority?: PriorityLevel;
  onSuccess: (message: string) => void;
}

function getDateInputString(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const PRIORITY_OPTIONS: Array<{
  value: PriorityLevel;
  hint: string;
}> = [
  { value: "LOW", hint: "Pemantauan rutin (SLA 5–7 hari)" },
  { value: "MEDIUM", hint: "Penanganan standar (SLA 2–3 hari)" },
  { value: "HIGH", hint: "Risiko menyebar (SLA 24–48 jam)" },
  { value: "CRITICAL", hint: "Darurat wabah / klaster (SLA <= 24 jam)" },
];

export function VerifyTriageDialog({
  open,
  onOpenChange,
  reportId,
  ticketNumber,
  initialPriority = "MEDIUM",
  onSuccess,
}: VerifyTriageDialogProps) {
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();

  const todayStr = React.useMemo(() => getDateInputString(0), []);
  const defaultTargetDate = React.useMemo(() => getDateInputString(3), []);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<VerifyReportInput>({
    resolver: zodResolver(verifyReportSchema),
    defaultValues: {
      reportId,
      priority: initialPriority,
      targetDate: defaultTargetDate,
      note: "",
    },
  });

  const selectedPriority = watch("priority");

  React.useEffect(() => {
    if (open) {
      setServerError(null);
      reset({
        reportId,
        priority: initialPriority,
        targetDate: defaultTargetDate,
        note: "",
      });
    }
  }, [open, reportId, initialPriority, defaultTargetDate, reset]);

  const onSubmit = (values: VerifyReportInput) => {
    setServerError(null);
    startTransition(async () => {
      const result = await verifyReportAction(values);
      if (!result.success) {
        setServerError(result.error ?? "Gagal memverifikasi laporan.");
        return;
      }
      onOpenChange(false);
      onSuccess(
        result.message ?? "Laporan diverifikasi dan masuk antrean penanganan."
      );
    });
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !isPending && onOpenChange(next)}>
      <DialogContent onClose={() => !isPending && onOpenChange(false)}>
        <DialogHeader>
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 font-mono text-[11px] font-medium text-sky-700">
              {ticketNumber}
            </span>
            <span className="font-mono text-[11px] text-zinc-500">
              SUBMITTED → VERIFIED
            </span>
          </div>
          <DialogTitle>Verifikasi &amp; Tetapkan Prioritas Proyek</DialogTitle>
          <DialogDescription>
            Tetapkan tingkat kegawatan penyakit dan target tenggat SLA. Anda
            akan tercatat otomatis sebagai Petugas PIC proyek ini.
          </DialogDescription>
        </DialogHeader>

        {serverError && (
          <Alert variant="destructive" className="mt-3">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>
        )}

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-4 space-y-4"
          noValidate
        >
          <input type="hidden" {...register("reportId")} />

          {/* PriorityLevel Selector */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-zinc-700">
              Tingkat Prioritas Proyek <span className="text-rose-600">*</span>
            </Label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {PRIORITY_OPTIONS.map((opt) => {
                const cfg = PRIORITY_LEVEL_CONFIG[opt.value];
                const active = selectedPriority === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      setValue("priority", opt.value, { shouldValidate: true })
                    }
                    className={`flex min-h-11 flex-col items-start justify-center rounded-md border p-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                      active
                        ? "border-teal-700 bg-teal-50/50"
                        : "border-zinc-200 bg-white hover:bg-zinc-50"
                    }`}
                  >
                    <span
                      className={`inline-flex rounded-full border px-2 py-0 text-[11px] font-medium ${cfg.badgeClass}`}
                    >
                      {cfg.label} ({opt.value})
                    </span>
                    <span className="mt-1 text-[11px] text-zinc-500">
                      {opt.hint}
                    </span>
                  </button>
                );
              })}
            </div>
            {errors.priority && (
              <p className="text-xs font-medium text-rose-600">
                {errors.priority.message}
              </p>
            )}
          </div>

          {/* SLA Target Deadline */}
          <div className="space-y-1.5">
            <Label
              htmlFor="targetDate"
              className="flex items-center gap-1.5 text-xs font-medium text-zinc-700"
            >
              <CalendarClock className="h-3.5 w-3.5 text-teal-700" />
              <span>
                Target Tenggat SLA <span className="text-rose-600">*</span>
              </span>
            </Label>
            <Input
              id="targetDate"
              type="date"
              min={todayStr}
              disabled={isPending}
              className="min-h-11 rounded-md border-zinc-200 font-mono text-xs tabular-nums shadow-none focus-visible:ring-teal-700"
              {...register("targetDate")}
            />
            {errors.targetDate && (
              <p className="text-xs font-medium text-rose-600">
                {errors.targetDate.message}
              </p>
            )}
          </div>

          {/* Optional Triage Note */}
          <div className="space-y-1.5">
            <Label
              htmlFor="triageNote"
              className="text-xs font-medium text-zinc-700"
            >
              Catatan Triase Lapangan (Opsional)
            </Label>
            <Textarea
              id="triageNote"
              rows={3}
              disabled={isPending}
              placeholder="Contoh: Survei cepat jentik mengonfirmasi risiko DBD, dijadwalkan fogging fokus dan abatisasi."
              {...register("note")}
            />
            {errors.note && (
              <p className="text-xs font-medium text-rose-600">
                {errors.note.message}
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
              variant="primary"
              disabled={isPending}
              className="min-h-11 sm:min-h-9"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Memverifikasi...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  <span>Konfirmasi Verifikasi</span>
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
