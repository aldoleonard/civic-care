import type { ReportStatus } from "@prisma/client";
import { CalendarClock, CheckCircle2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SLADeadlineBadgeProps {
  targetDate: Date | string | null;
  status: ReportStatus;
  resolvedAt?: Date | string | null;
  className?: string;
}

function formatShortDateID(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

export function SLADeadlineBadge({
  targetDate,
  status,
  resolvedAt,
  className,
}: SLADeadlineBadgeProps) {
  if (!targetDate) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 font-mono text-[11px] tabular-nums text-zinc-400",
          className
        )}
      >
        SLA belum ditetapkan
      </span>
    );
  }

  const target =
    typeof targetDate === "string" ? new Date(targetDate) : targetDate;
  const dateLabel = formatShortDateID(target);

  if (status === "RESOLVED" && resolvedAt) {
    const resolved =
      typeof resolvedAt === "string" ? new Date(resolvedAt) : resolvedAt;
    const onTime = resolved.getTime() <= target.getTime();
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums",
          onTime
            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
            : "border-amber-200 bg-amber-50 text-amber-800",
          className
        )}
      >
        <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>
          {onTime ? "Tepat SLA" : "Lewat SLA"} • {dateLabel}
        </span>
      </span>
    );
  }

  if (status === "REJECTED") {
    return (
      <span
        className={cn(
          "inline-flex items-center rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[11px] tabular-nums text-zinc-500",
          className
        )}
      >
        SLA: {dateLabel}
      </span>
    );
  }

  const nowMs = Date.now();
  const diffHours = (target.getTime() - nowMs) / (1000 * 60 * 60);

  if (diffHours < 0) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-rose-300 bg-rose-50 px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-rose-700",
          className
        )}
      >
        <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>Terlambat • {dateLabel}</span>
      </span>
    );
  }

  if (diffHours <= 24) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-amber-800",
          className
        )}
      >
        <CalendarClock className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>Segera • {dateLabel}</span>
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-zinc-200 bg-zinc-100 px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-zinc-700",
        className
      )}
    >
      <CalendarClock className="h-3 w-3 shrink-0 text-zinc-500" aria-hidden="true" />
      <span>SLA: {dateLabel}</span>
    </span>
  );
}
