import * as React from "react";
import { cn } from "@/lib/utils";

interface InlineDotListProps {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
}

/**
 * Inline metadata row separated by middle dots.
 * Uses CSS overflow clipping with negative left margin so any leading dot on a
 * line (including wrapped lines on narrow viewports) is hidden automatically.
 */
export function InlineDotList({
  children,
  className,
  innerClassName,
}: InlineDotListProps) {
  return (
    <div className={cn("civic-dot-list", className)}>
      <div className={cn("civic-dot-list-inner", innerClassName)}>
        {children}
      </div>
    </div>
  );
}
