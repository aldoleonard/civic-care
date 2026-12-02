import type { ReportStatus } from "@prisma/client";
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  ShieldCheck,
  Wrench,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDateTimeWIB } from "@/lib/status-meta";

export interface StateMachineStepperProps {
  status: ReportStatus;
  createdAt: Date | string;
  verifiedAt?: Date | string | null;
  inProgressAt?: Date | string | null;
  resolvedAt?: Date | string | null;
  rejectedAt?: Date | string | null;
  rejectionReason?: string | null;
}

const NORMAL_ORDER: ReportStatus[] = [
  "SUBMITTED",
  "VERIFIED",
  "IN_PROGRESS",
  "RESOLVED",
];

export function StateMachineStepper({
  status,
  createdAt,
  verifiedAt,
  inProgressAt,
  resolvedAt,
  rejectedAt,
  rejectionReason,
}: StateMachineStepperProps) {
  if (status === "REJECTED") {
    return (
      <div className="space-y-4 border-y border-[#DCE4DF] py-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="border-t-2 border-[#1B614B] pt-3">
            <div className="flex items-center gap-2 text-[#1B614B]">
              <FileText className="h-[18px] w-[18px]" aria-hidden="true" />
              <span className="font-display text-base font-bold tabular-nums">
                01
              </span>
            </div>
            <p className="mt-1.5 text-sm font-bold text-[#18201D]">
              Laporan Masuk
            </p>
            <p className="mt-0.5 text-sm tabular-nums text-[#4A5550]">
              {formatDateTimeWIB(createdAt)}
            </p>
          </div>

          <div className="border-t-2 border-[#DC2626] pt-3">
            <div className="flex items-center gap-2 text-[#B91C1C]">
              <XCircle className="h-[18px] w-[18px]" aria-hidden="true" />
              <span className="font-display text-base font-bold tabular-nums">
                02
              </span>
            </div>
            <p className="mt-1.5 text-sm font-bold text-[#B91C1C]">
              Laporan Ditolak (Final)
            </p>
            <p className="mt-0.5 text-sm tabular-nums text-[#4A5550]">
              {formatDateTimeWIB(rejectedAt ?? null)}
            </p>
          </div>
        </div>

        {rejectionReason && (
          <div className="border-l-2 border-[#DC2626] pl-4 text-sm leading-[1.6] text-[#18201D]">
            <p className="inline-flex items-center gap-1.5 font-semibold text-[#B91C1C]">
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
              <span>Alasan Penolakan</span>
            </p>
            <p className="mt-1 text-[#4A5550]">{rejectionReason}</p>
          </div>
        )}
      </div>
    );
  }

  const currentIdx = NORMAL_ORDER.indexOf(status);

  const steps = [
    {
      key: "SUBMITTED" as const,
      stepNumber: "01",
      label: "Laporan Masuk",
      timestamp: createdAt,
      icon: FileText,
    },
    {
      key: "VERIFIED" as const,
      stepNumber: "02",
      label: "Diverifikasi",
      timestamp: verifiedAt ?? null,
      icon: ShieldCheck,
    },
    {
      key: "IN_PROGRESS" as const,
      stepNumber: "03",
      label: "Sedang Ditangani",
      timestamp: inProgressAt ?? null,
      icon: Wrench,
    },
    {
      key: "RESOLVED" as const,
      stepNumber: "04",
      label: "Selesai Ditangani",
      timestamp: resolvedAt ?? null,
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="border-y border-[#DCE4DF] py-6">
      <ol className="grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-4">
        {steps.map((step, idx) => {
          const isReached = idx <= currentIdx;
          const isCurrent = idx === currentIdx && status !== "RESOLVED";
          const StepIcon = step.icon;

          return (
            <li
              key={step.key}
              className={cn(
                "w-full max-w-none border-t-2 pt-3",
                isReached ? "border-[#1B614B]" : "border-[#DCE4DF]"
              )}
            >
              <div className="flex items-center gap-2">
                <StepIcon
                  className={cn(
                    "h-[18px] w-[18px] shrink-0",
                    isReached ? "text-[#1B614B]" : "text-[#8C9993]"
                  )}
                  aria-hidden="true"
                />
                <span
                  className={cn(
                    "font-display text-base font-bold tabular-nums",
                    isReached ? "text-[#1B614B]" : "text-[#8C9993]"
                  )}
                >
                  {step.stepNumber}
                </span>
                {isCurrent && (
                  <span className="text-xs font-semibold text-[#1B614B]">
                    Tahap ini
                  </span>
                )}
              </div>

              <p
                className={cn(
                  "mt-1.5 text-sm",
                  isReached
                    ? "font-bold text-[#18201D]"
                    : "font-medium text-[#6B7671]"
                )}
              >
                {step.label}
              </p>

              <p className="mt-0.5 text-sm tabular-nums text-[#4A5550]">
                {step.timestamp ? formatDateTimeWIB(step.timestamp) : "Menunggu"}
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
