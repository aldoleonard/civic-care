"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  maxWidthClass?: string;
  mobileFullscreen?: boolean;
}

export function Dialog({
  open,
  onOpenChange,
  children,
  maxWidthClass = "max-w-lg",
  mobileFullscreen = false,
}: DialogProps) {
  React.useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onOpenChange(false);
      }
    }

    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    const originalHtmlOverflow = document.documentElement.style.overflow;
    const originalBodyPaddingRight = document.body.style.paddingRight;
    const originalBodyBg = document.body.style.backgroundColor;
    const fixedHeader = document.querySelector("header");
    const originalHeaderPaddingRight = fixedHeader
      ? fixedHeader.style.paddingRight
      : "";

    document.documentElement.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
      document.body.style.backgroundColor = "#0E261E";
      if (fixedHeader) {
        fixedHeader.style.paddingRight = `${scrollbarWidth}px`;
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.documentElement.style.overflow = originalHtmlOverflow;
      document.body.style.paddingRight = originalBodyPaddingRight;
      document.body.style.backgroundColor = originalBodyBg;
      if (fixedHeader) {
        fixedHeader.style.paddingRight = originalHeaderPaddingRight;
      }
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center text-left",
        mobileFullscreen ? "p-0 sm:p-6" : "p-4 sm:p-6"
      )}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="fixed inset-0 bg-[#0E261E]/65"
        onClick={() => onOpenChange(false)}
        aria-hidden="true"
      />
      <div
        className={cn(
          "relative z-10 w-full",
          mobileFullscreen && "h-[100dvh] sm:h-auto",
          maxWidthClass
        )}
      >
        {children}
      </div>
    </div>
  );
}

export function DialogContent({
  children,
  className,
  onClose,
  mobileFullscreen = false,
}: {
  children: React.ReactNode;
  className?: string;
  onClose?: () => void;
  mobileFullscreen?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative overflow-y-auto overscroll-contain bg-white p-6 text-left shadow-xl sm:p-7",
        mobileFullscreen
          ? "h-[100dvh] max-h-[100dvh] rounded-none border-0 sm:squircle-lg sm:h-auto sm:max-h-[90vh] sm:rounded-[22px] sm:border sm:border-[#DCE4DF]"
          : "squircle-lg max-h-[90vh] border border-[#DCE4DF]",
        className
      )}
    >
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup dialog"
          className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full text-[#4A5550] transition-colors hover:bg-[#F5F4EE] hover:text-[#18201D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]"
        >
          <X className="h-5 w-5" />
        </button>
      )}
      {children}
    </div>
  );
}

export function DialogHeader({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col space-y-1.5 pr-8 text-left", className)}>
      {children}
    </div>
  );
}

export function DialogTitle({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h2
      className={cn(
        "font-display text-lg font-bold tracking-tight text-zinc-950",
        className
      )}
    >
      {children}
    </h2>
  );
}

export function DialogDescription({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p className={cn("text-sm leading-relaxed text-zinc-600", className)}>
      {children}
    </p>
  );
}

export function DialogFooter({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mt-6 flex flex-col-reverse gap-2.5 border-t border-zinc-200/80 pt-4 sm:flex-row sm:justify-end",
        className
      )}
    >
      {children}
    </div>
  );
}
