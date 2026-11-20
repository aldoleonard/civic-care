import type { CategoryDomain } from "@prisma/client";
import { cn } from "@/lib/utils";
import { CATEGORY_DOMAIN_CONFIG } from "@/lib/status-meta";

export interface DomainBadgeProps {
  domain: CategoryDomain;
  className?: string;
}

export function DomainBadge({ domain, className }: DomainBadgeProps) {
  const cfg = CATEGORY_DOMAIN_CONFIG[domain];
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-medium",
        cfg.badgeClass,
        className
      )}
    >
      {cfg.label}
    </span>
  );
}
