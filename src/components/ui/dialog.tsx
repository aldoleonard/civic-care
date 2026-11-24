"use client";

import * as React from "react";
import { createPortal } from "react-dom";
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
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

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
    const fixedHeader = document.querySelector<HTMLElement>("header");
    const isFixedHeader =
      fixedHeader &&
      window.getComputedStyle(fixedHeader).position === "fixed";
    const originalHeaderPaddingRight =
      isFixedHeader && fixedHeader ? fixedHeader.style.paddingRight : "";

    document.documentElement.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
      if (isFixedHeader && fixedHeader) {
        fixedHeader.style.paddingRight = `${scrollbarWidth}px`;
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.documentElement.style.overflow = originalHtmlOverflow;
      document.body.style.paddingRight = originalBodyPaddingRight;
      if (isFixedHeader && fixedHeader) {
        fixedHeader.style.paddingRight = originalHeaderPaddingRight;
      }
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onOpenChange]);

  if (!open || !mounted) return null;

  return createPortal(
    <div
      className={cn(
        "fixed inset-0 z-[100] flex items-center justify-center text-left",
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
    </div>,
    document.body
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
        "relative overflow-y-auto overscroll-contain bg-white p-6 text-left shadow-[0_24px_60px_-12px_rgba(14,38,30,0.28)] sm:p-7",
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
          className="absolute right-4 top-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full text-[#4A5550] transition-colors hover:bg-[#F4F7F5] hover:text-[#18201D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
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
    <div className={cn("flex flex-col space-y-1.5 pr-10 text-left", className)}>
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
        "font-display text-xl font-bold tracking-tight text-[#18201D] sm:text-2xl",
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
    <p className={cn("text-sm leading-[1.6] text-[#4A5550]", className)}>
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
        "flex flex-col-reverse gap-2.5 border-t border-[#DCE4DF] bg-white px-6 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-7",
        className
      )}
    >
      {children}
    </div>
  );
}
