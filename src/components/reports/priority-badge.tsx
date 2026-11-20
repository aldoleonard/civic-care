import type { PriorityLevel } from "@prisma/client";
import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { PRIORITY_LEVEL_CONFIG } from "@/lib/status-meta";

export interface PriorityBadgeProps {
  priority: PriorityLevel;
  className?: string;
}

export function PriorityBadge({ priority, className }: PriorityBadgeProps) {
  const cfg = PRIORITY_LEVEL_CONFIG[priority];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium",
        cfg.badgeClass,
        className
      )}
    >
      {priority === "CRITICAL" && (
        <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
      )}
      <span>{cfg.label}</span>
    </span>
  );
}
