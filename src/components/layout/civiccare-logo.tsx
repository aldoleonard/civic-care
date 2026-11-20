import * as React from "react";
import { cn } from "@/lib/utils";

export interface CivicCareLogoProps {
  theme?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  showSubtitle?: boolean;
  className?: string;
}

export function CivicCareLogo({
  theme = "light",
  size = "md",
  showSubtitle = true,
  className,
}: CivicCareLogoProps) {
  const isDark = theme === "dark";

  const shieldSizeClass =
    size === "lg"
      ? "h-12 w-11"
      : size === "sm"
        ? "h-9 w-8"
        : "h-11 w-10";

  return (
    <div className={cn("inline-flex items-center gap-3", className)}>
      {/* Co-Branded Emblem: Lambang Daerah Kabupaten Cirebon */}
      <div
        className={cn(
          "relative flex shrink-0 items-center justify-center rounded-xl border p-1",
          isDark
            ? "border-emerald-800/70 bg-[#0B352C]"
            : "border-zinc-200/90 bg-white",
          shieldSizeClass
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/logo-kab-cirebon.svg"
          alt="Lambang Kabupaten Cirebon"
          className="h-full w-full object-contain"
        />
      </div>

      <div className="leading-tight">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "font-display font-bold tracking-tight",
              size === "lg"
                ? "text-xl sm:text-2xl"
                : size === "sm"
                  ? "text-base"
                  : "text-lg sm:text-xl",
              isDark ? "text-white" : "text-zinc-950"
            )}
          >
            CivicCare
          </span>
          <span
            className={cn(
              "rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider",
              isDark
                ? "border-emerald-700/80 bg-emerald-950/90 text-[#D9F99D]"
                : "border-amber-300/90 bg-amber-50 text-amber-900"
            )}
          >
            KAB. CIREBON
          </span>
        </div>
        {showSubtitle && (
          <span
            className={cn(
              "block text-xs font-medium",
              isDark ? "text-emerald-200/80" : "text-zinc-600"
            )}
          >
            Layanan Publik &amp; Surveilans Kesehatan
          </span>
        )}
      </div>
    </div>
  );
}
