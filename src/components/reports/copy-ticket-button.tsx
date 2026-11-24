"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CopyTicketButtonProps {
  ticketNumber: string;
  className?: string;
}

export function CopyTicketButton({
  ticketNumber,
  className,
}: CopyTicketButtonProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(ticketNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={
        copied
          ? `Nomor tiket ${ticketNumber} disalin`
          : `Salin nomor tiket ${ticketNumber}`
      }
      title={copied ? "Disalin!" : "Salin nomor tiket"}
      className={cn(
        "inline-flex h-6 items-center gap-1 rounded-full px-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]",
        copied
          ? "bg-[#E7EFEA] text-[#1B614B]"
          : "text-[#6B7671] hover:bg-[#F2F6F3] hover:text-[#14362B]",
        className
      )}
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Disalin</span>
        </>
      ) : (
        <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
    </button>
  );
}
