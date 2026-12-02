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
      title={copied ? "Disalin" : "Salin nomor tiket"}
      className={cn(
        "inline-flex h-7 w-7 items-center justify-center rounded-full text-[#6B7671] transition-colors hover:bg-[#F4F7F5] hover:text-[#1B614B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]",
        className
      )}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-[#1B614B]" aria-hidden="true" />
      ) : (
        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
      )}
    </button>
  );
}
