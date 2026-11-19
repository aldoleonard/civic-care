import type { ReportStatus } from "@prisma/client";
import { Check, X, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDateTimeWIB } from "@/lib/status-config";

export interface StateMachineStepperProps {
  status: ReportStatus;
  createdAt: Date | string;
  verifiedAt?: Date | string | null;
  inProgressAt?: Date | string | null;
  resolvedAt?: Date | string | null;
  rejectedAt?: Date | string | null;
  rejectionReason?: string | null;
}

interface StepDefinition {
  key: ReportStatus;
  stepNumber: string;
  label: string;
  timestamp: Date | string | null;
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
      <div className="rounded-lg border border-zinc-200/80 bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          {/* Step 1: Submitted (Completed) */}
          <div className="flex items-center gap-3">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-white">
              <Check className="h-3.5 w-3.5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-zinc-950">
                1. Dilaporkan (SUBMITTED)
              </p>
              <p className="font-mono text-[11px] tabular-nums text-zinc-400">
                {formatDateTimeWIB(createdAt)}
              </p>
            </div>
          </div>

          <div
            className="hidden h-px flex-1 bg-rose-300 sm:block"
            aria-hidden="true"
          />

          {/* Step 2: Rejected (Terminal Rose) */}
          <div className="flex items-center gap-3">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-rose-600 text-white">
              <X className="h-3.5 w-3.5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-rose-700">
                2. Ditolak — Status Final (REJECTED)
              </p>
              <p className="font-mono text-[11px] tabular-nums text-zinc-400">
                {formatDateTimeWIB(rejectedAt ?? null)}
              </p>
            </div>
          </div>
        </div>

        {rejectionReason && (
          <div className="mt-4 flex items-start gap-2.5 rounded-md border border-rose-200 bg-rose-50/70 px-3.5 py-2.5 text-xs text-rose-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <div>
              <span className="font-semibold">Alasan Penolakan: </span>
              <span>{rejectionReason}</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  const currentIdx = NORMAL_ORDER.indexOf(status);

  const steps: StepDefinition[] = [
    {
      key: "SUBMITTED",
      stepNumber: "01",
      label: "Dilaporkan",
      timestamp: createdAt,
    },
    {
      key: "VERIFIED",
      stepNumber: "02",
      label: "Terverifikasi",
      timestamp: verifiedAt ?? null,
    },
    {
      key: "IN_PROGRESS",
      stepNumber: "03",
      label: "Sedang Ditangani",
      timestamp: inProgressAt ?? null,
    },
    {
      key: "RESOLVED",
      stepNumber: "04",
      label: "Selesai Ditangani",
      timestamp: resolvedAt ?? null,
    },
  ];

  return (
    <div className="rounded-lg border border-zinc-200/80 bg-white p-4 sm:p-5">
      {/* Desktop Horizontal Stepper */}
      <ol className="hidden items-start justify-between sm:flex">
        {steps.map((step, idx) => {
          const isCompleted =
            idx < currentIdx || (status === "RESOLVED" && idx === currentIdx);
          const isActive = idx === currentIdx && status !== "RESOLVED";
          const isLast = idx === steps.length - 1;

          return (
            <li
              key={step.key}
              className={cn("flex items-start", !isLast && "flex-1")}
            >
              <div className="flex flex-col items-start">
                <div className="flex items-center gap-2.5">
                  <div
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold transition-colors",
                      isCompleted && "bg-emerald-600 text-white",
                      isActive &&
                        step.key === "IN_PROGRESS" &&
                        "border-2 border-amber-600 bg-amber-50 text-amber-800",
                      isActive &&
                        step.key !== "IN_PROGRESS" &&
                        "border-2 border-blue-600 bg-blue-50 text-blue-700",
                      !isCompleted &&
                        !isActive &&
                        "border border-zinc-300 bg-zinc-50 text-zinc-400"
                    )}
                  >
                    {isCompleted ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      step.stepNumber
                    )}
                  </div>
                  <div>
                    <p
                      className={cn(
                        "whitespace-nowrap text-xs font-semibold",
                        isCompleted || isActive
                          ? "text-zinc-950"
                          : "text-zinc-400"
                      )}
                    >
                      {step.label}
                    </p>
                    <p className="font-mono text-[11px] tabular-nums text-zinc-400">
                      {step.timestamp
                        ? formatDateTimeWIB(step.timestamp)
                        : "Menunggu"}
                    </p>
                  </div>
                </div>
              </div>

              {!isLast && (
                <div
                  className={cn(
                    "mx-3 mt-3.5 h-px flex-1",
                    idx < currentIdx ? "bg-emerald-500" : "bg-zinc-200"
                  )}
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>

      {/* Mobile Compact Vertical Stepper */}
      <ol className="space-y-3 border-l border-zinc-200 pl-4 sm:hidden">
        {steps.map((step, idx) => {
          const isCompleted =
            idx < currentIdx || (status === "RESOLVED" && idx === currentIdx);
          const isActive = idx === currentIdx && status !== "RESOLVED";

          return (
            <li key={step.key} className="relative flex items-start gap-3">
              <span
                className={cn(
                  "absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full ring-4 ring-white",
                  isCompleted && "bg-emerald-600",
                  isActive &&
                    (step.key === "IN_PROGRESS"
                      ? "bg-amber-600 animate-pulse"
                      : "bg-blue-600"),
                  !isCompleted && !isActive && "bg-zinc-300"
                )}
                aria-hidden="true"
              />
              <div>
                <p
                  className={cn(
                    "text-xs font-semibold",
                    isCompleted || isActive ? "text-zinc-950" : "text-zinc-400"
                  )}
                >
                  {step.stepNumber}. {step.label}
                </p>
                <p className="font-mono text-[11px] tabular-nums text-zinc-400">
                  {step.timestamp
                    ? formatDateTimeWIB(step.timestamp)
                    : "Menunggu"}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
