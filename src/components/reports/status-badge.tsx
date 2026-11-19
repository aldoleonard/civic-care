import type { ReportStatus } from "@prisma/client";
import { cn } from "@/lib/utils";
import { REPORT_STATUS_CONFIG } from "@/lib/status-config";

export interface StatusBadgeProps {
  status: ReportStatus;
  compact?: boolean;
  className?: string;
}

export function StatusBadge({
  status,
  compact = false,
  className,
}: StatusBadgeProps) {
  const config = REPORT_STATUS_CONFIG[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium",
        config.badgeClass,
        className
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 shrink-0 rounded-full",
          config.dotClass,
          config.isPulsing && "animate-pulse"
        )}
        aria-hidden="true"
      />
      <span>{compact ? config.shortLabel : config.label}</span>
    </span>
  );
}
