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
import { DatePicker } from "@/components/ui/date-picker";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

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
  dotColor: string;
  hint: string;
}> = [
  { value: "LOW", dotColor: "#64748B", hint: "Pemantauan rutin (SLA 5-7 hari)" },
  {
    value: "MEDIUM",
    dotColor: "#1B614B",
    hint: "Penanganan standar (SLA 2-3 hari)",
  },
  {
    value: "HIGH",
    dotColor: "#D97706",
    hint: "Risiko meluas (SLA 24-48 jam)",
  },
  {
    value: "CRITICAL",
    dotColor: "#DC2626",
    hint: "Darurat segera (SLA <= 24 jam)",
  },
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
  const selectedTargetDate = watch("targetDate");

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
          onSubmit={handleSubmit(onSubmit)}
          className="flex min-h-full flex-col justify-between"
          noValidate
        >
          <input type="hidden" {...register("reportId")} />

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
                  Verifikasi Lapangan
                </span>
              </div>
              <DialogTitle className="text-2xl text-[#18201D]">
                Verifikasi &amp; Tetapkan Prioritas
              </DialogTitle>
              <DialogDescription className="text-[15px] leading-[1.6] text-[#4A5550]">
                Pilih tingkat urgensi dan tenggat SLA. Anda akan tercatat
                sebagai petugas penanggung jawab laporan ini.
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

              {/* Priority Selector */}
              <div className="space-y-2.5">
                <Label className="text-sm font-semibold text-[#18201D]">
                  Tingkat Prioritas <span className="text-[#DC2626]">*</span>
                </Label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {PRIORITY_OPTIONS.map((opt) => {
                    const cfg = PRIORITY_LEVEL_CONFIG[opt.value];
                    const active = selectedPriority === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          setValue("priority", opt.value, {
                            shouldValidate: true,
                          })
                        }
                        className={cn(
                          "squircle-md flex min-h-[68px] flex-col items-start justify-center border px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#1B614B]",
                          active
                            ? "border-[#1B614B] bg-[#E7EFEA]/55"
                            : "border-[#DCE4DF] bg-white hover:border-[#C5D6CC] hover:bg-[#FAFBF9]"
                        )}
                      >
                        <span className="inline-flex items-center gap-2 text-sm font-bold text-[#18201D]">
                          <span
                            aria-hidden="true"
                            className="inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full"
                            style={{ backgroundColor: opt.dotColor }}
                          />
                          <span>{cfg.label}</span>
                        </span>
                        <span className="mt-1 text-[13px] leading-snug text-[#4A5550]">
                          {opt.hint}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {errors.priority && (
                  <p className="text-sm font-medium text-[#B91C1C]">
                    {errors.priority.message}
                  </p>
                )}
              </div>

              {/* SLA Target Deadline */}
              <div className="space-y-2">
                <Label
                  htmlFor="targetDate"
                  className="flex items-center gap-2 text-sm font-semibold text-[#18201D]"
                >
                  <CalendarClock
                    className="h-4 w-4 text-[#1B614B]"
                    aria-hidden="true"
                  />
                  <span>
                    Target Tenggat SLA <span className="text-[#DC2626]">*</span>
                  </span>
                </Label>
                <input type="hidden" {...register("targetDate")} />
                <DatePicker
                  id="targetDate"
                  value={selectedTargetDate ?? ""}
                  min={todayStr}
                  disabled={isPending}
                  onChange={(nextDate) =>
                    setValue("targetDate", nextDate, { shouldValidate: true })
                  }
                />
                {errors.targetDate && (
                  <p className="text-sm font-medium text-[#B91C1C]">
                    {errors.targetDate.message}
                  </p>
                )}
              </div>

              {/* Optional Triage Note */}
              <div className="space-y-2">
                <Label
                  htmlFor="triageNote"
                  className="text-sm font-semibold text-[#18201D]"
                >
                  Catatan Verifikasi{" "}
                  <span className="font-normal text-[#6B7671]">(Opsional)</span>
                </Label>
                <Textarea
                  id="triageNote"
                  rows={3}
                  disabled={isPending}
                  className="min-h-[104px] text-base sm:text-sm"
                  placeholder="Contoh: Kondisi lapangan terkonfirmasi, tim dijadwalkan turun besok pagi."
                  {...register("note")}
                />
                {errors.note && (
                  <p className="text-sm font-medium text-[#B91C1C]">
                    {errors.note.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Symmetrical Full-Bleed Modal Footer (Matches Landing Page Ticket Modal) */}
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
                  <span>Memverifikasi...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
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
