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

const CLOSE_DURATION_MS = 170;

export function Dialog({
  open,
  onOpenChange,
  children,
  maxWidthClass = "max-w-lg",
  mobileFullscreen = false,
}: DialogProps) {
  const [mounted, setMounted] = React.useState(false);
  const [rendered, setRendered] = React.useState(open);
  const [visible, setVisible] = React.useState(false);
  const onOpenChangeRef = React.useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    let raf1 = 0;
    let raf2 = 0;
    let closeTimer: ReturnType<typeof setTimeout> | null = null;

    if (open) {
      setRendered(true);
      raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          setVisible(true);
        });
      });
    } else if (rendered) {
      setVisible(false);
      closeTimer = setTimeout(() => {
        setRendered(false);
      }, CLOSE_DURATION_MS);
    }

    return () => {
      if (raf1) window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
      if (closeTimer) clearTimeout(closeTimer);
    };
  }, [open, rendered]);

  React.useEffect(() => {
    if (!rendered) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onOpenChangeRef.current(false);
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

    // Lock only <html> (never <body>) so position:sticky dashboard headers stay pinned.
    // Runs strictly once per open/close lifecycle (never on parent re-renders) for zero jitter
    // and full edge-to-edge backdrop coverage with zero right-side scrollbar strip.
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
  }, [rendered]);

  if (!rendered || !mounted) return null;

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
        className={cn(
          "civic-dialog-backdrop fixed inset-0 bg-[#0E261E]/65 transition-opacity",
          visible
            ? "opacity-100 duration-200 ease-out"
            : "opacity-0 duration-150 ease-in"
        )}
        onClick={() => onOpenChange(false)}
        aria-hidden="true"
      />
      <div
        className={cn(
          "civic-dialog-panel relative z-10 w-full will-change-transform transition-[opacity,transform]",
          visible
            ? "translate-y-0 scale-100 opacity-100 duration-[220ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
            : "translate-y-2 scale-[0.96] opacity-0 duration-150 ease-[cubic-bezier(0.32,0.72,0,1)]",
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
        "relative flex flex-col overflow-hidden bg-white text-left shadow-[0_24px_60px_-12px_rgba(14,38,30,0.28)]",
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
          className="absolute right-3.5 top-3.5 z-30 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#4A5550] transition-colors hover:bg-[#F4F7F5] hover:text-[#18201D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      )}
      {children}
    </div>
  );
}

export function DialogBody({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "civic-dialog-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain",
        className
      )}
    >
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
    <div
      className={cn(
        "shrink-0 flex flex-col space-y-1.5 bg-white pr-10 text-left",
        className
      )}
    >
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
        "shrink-0 flex flex-col-reverse gap-2.5 border-t border-[#DCE4DF] bg-white px-6 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-7",
        className
      )}
    >
      {children}
    </div>
  );
}
