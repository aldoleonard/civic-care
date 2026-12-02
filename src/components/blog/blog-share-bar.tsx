"use client";

import * as React from "react";
import { Check, Link2, Share2 } from "lucide-react";

export interface BlogShareBarProps {
  title: string;
  slug: string;
}

export function BlogShareBar({ title, slug }: BlogShareBarProps) {
  const [copied, setCopied] = React.useState(false);

  const getShareUrl = () => {
    if (typeof window === "undefined") return `/blog/${slug}`;
    return `${window.location.origin}/blog/${slug}`;
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(getShareUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const handleShareWhatsApp = () => {
    const shareUrl = getShareUrl();
    const message = `${title} | Buletin Resmi Civic Care Kabupaten Cirebon\n${shareUrl}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div className="mt-10 flex flex-col items-start justify-between gap-5 border-y border-[#DCE4DF] py-6 xl:flex-row xl:items-center">
      <div>
        <p className="text-base font-bold text-[#18201D]">
          Bagikan info ini ke warga sekitar
        </p>
        <p className="mt-1 max-w-none text-[15px] leading-[1.55] text-[#4A5550]">
          Bantu sebarkan peringatan dini dan jadwal layanan ke grup keluarga atau
          RT/RW.
        </p>
      </div>

      <div className="grid w-full shrink-0 grid-cols-1 gap-2.5 sm:grid-cols-2 xl:flex xl:w-auto xl:items-center">
        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#DCE4DF] bg-white px-5 text-sm font-semibold text-[#18201D] transition-colors duration-150 hover:border-[#1B614B] hover:text-[#1B614B] active:bg-[#F4F7F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B] xl:w-auto"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 shrink-0 text-[#1B614B]" aria-hidden="true" />
              <span>Tautan Tersalin</span>
            </>
          ) : (
            <>
              <Link2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Salin Tautan</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleShareWhatsApp}
          className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#1B614B] px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#144B3A] active:bg-[#144B3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B] xl:w-auto"
        >
          <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Bagikan via WhatsApp</span>
        </button>
      </div>
    </div>
  );
}
