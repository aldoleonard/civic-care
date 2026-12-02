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
        : "h-9 w-9";

  return (
    <div className={cn("inline-flex shrink-0 items-center gap-2.5", className)}>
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
          width={36}
          height={40}
          fetchPriority="high"
          className="h-full w-full object-contain"
        />
      </div>

      <div className="leading-none">
        <span
          className={cn(
            "block whitespace-nowrap font-brand font-extrabold leading-none tracking-[-0.03em] transition-colors duration-200",
            size === "lg"
              ? "text-[26px]"
              : size === "sm"
                ? "text-[19px]"
                : "text-[21px] sm:text-[23px]",
            isDark ? "text-white" : "text-[#0E261E]"
          )}
        >
          Civic Care
        </span>
        {showSubtitle && (
          <span
            className={cn(
              "mt-1 block whitespace-nowrap text-xs font-medium leading-normal",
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
