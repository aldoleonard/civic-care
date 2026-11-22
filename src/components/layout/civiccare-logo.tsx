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
  showSubtitle = false,
  className,
}: CivicCareLogoProps) {
  const isDark = theme === "dark";

  const shieldSizeClass =
    size === "lg"
      ? "h-11 w-11"
      : size === "sm"
        ? "h-8 w-8"
        : "h-10 w-10";

  return (
    <div className={cn("inline-flex shrink-0 items-center gap-3", className)}>
      <div
        className={cn(
          "relative flex shrink-0 items-center justify-center",
          shieldSizeClass
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/logo-kab-cirebon.svg"
          alt="Lambang Pemerintah Kabupaten Cirebon"
          width={40}
          height={44}
          fetchPriority="high"
          className="h-full w-full object-contain"
        />
      </div>

      <div className="leading-normal">
        <span
          className={cn(
            "block whitespace-nowrap font-display font-bold leading-[1.25] tracking-tight",
            size === "lg"
              ? "text-2xl"
              : size === "sm"
                ? "text-lg"
                : "text-xl",
            isDark ? "text-white" : "text-[#18201D]"
          )}
        >
          Civic Care
        </span>
        {showSubtitle && (
          <span
            className={cn(
              "block whitespace-nowrap text-xs font-medium leading-normal",
              isDark ? "text-[#C2CEC8]" : "text-[#4A5550]"
            )}
          >
            Kabupaten Cirebon
          </span>
        )}
      </div>
    </div>
  );
}
