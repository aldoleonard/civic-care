"use client";

import * as React from "react";
import type { CategoryDomain, PriorityLevel, ReportStatus } from "@prisma/client";
import {
  Search,
  CheckCircle2,
  Clock,
  MapPin,
  Tag,
  Sparkles,
  X,
  Link2,
  Check,
  Camera,
  ShieldCheck,
} from "lucide-react";
import { StatusBadge } from "@/components/reports/status-badge";
import { DomainBadge } from "@/components/reports/domain-badge";
import { PriorityBadge } from "@/components/reports/priority-badge";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface PublicLookupTicket {
  id: string;
  ticketNumber: string;
  title: string;
  status: ReportStatus;
  priority: PriorityLevel;
  categoryName: string;
  categoryDomain: CategoryDomain;
  districtName: string;
  addressDetail: string | null;
  evidenceImageUrl: string | null;
  resolutionImageUrl: string | null;
  resolutionNote: string | null;
  createdAtLabel: string;
  targetDateLabel: string | null;
  resolvedAtLabel: string | null;
}

export interface TicketLookupStripProps {
  tickets: PublicLookupTicket[];
}

const STEP_LABELS: Array<{ key: ReportStatus; step: string; label: string }> = [
  { key: "SUBMITTED", step: "01", label: "Dilaporkan" },
  { key: "VERIFIED", step: "02", label: "Terverifikasi" },
  { key: "IN_PROGRESS", step: "03", label: "Sedang Ditangani" },
  { key: "RESOLVED", step: "04", label: "Selesai Tuntas" },
];

function getStepIndex(status: ReportStatus): number {
  switch (status) {
    case "SUBMITTED":
      return 0;
    case "VERIFIED":
      return 1;
    case "IN_PROGRESS":
      return 2;
    case "RESOLVED":
      return 3;
    default:
      return 0;
  }
}

export function TicketLookupStrip({ tickets }: TicketLookupStripProps) {
  const [query, setQuery] = React.useState("");
  const [selectedTicket, setSelectedTicket] =
    React.useState<PublicLookupTicket | null>(null);
  const [notFoundQuery, setNotFoundQuery] = React.useState<string | null>(null);
  const [copiedLink, setCopiedLink] = React.useState(false);

  const sampleTickets = React.useMemo(() => tickets.slice(0, 4), [tickets]);

  // Support deep-linking via ?ticket=CC-20261119-0001 on page load
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const ticketParam = params.get("ticket")?.trim();
    if (!ticketParam) return;

    setQuery(ticketParam);
    const q = ticketParam.toLowerCase();
    const match = tickets.find(
      (t) =>
        t.ticketNumber.toLowerCase() === q ||
        t.ticketNumber.toLowerCase().includes(q)
    );
    if (match) {
      setSelectedTicket(match);
      setNotFoundQuery(null);
    } else {
      setNotFoundQuery(ticketParam);
    }
  }, [tickets]);

  const syncUrlQuery = (ticketNumber: string | null) => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (ticketNumber) {
      url.searchParams.set("ticket", ticketNumber);
    } else {
      url.searchParams.delete("ticket");
    }
    window.history.replaceState({}, "", url.toString());
  };

  const handleLookup = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = query.trim().toLowerCase();
    if (!q) return;

    const match = tickets.find(
      (t) =>
        t.ticketNumber.toLowerCase() === q ||
        t.ticketNumber.toLowerCase().includes(q) ||
        t.title.toLowerCase().includes(q) ||
        t.districtName.toLowerCase().includes(q)
    );

    if (match) {
      setSelectedTicket(match);
      setNotFoundQuery(null);
      syncUrlQuery(match.ticketNumber);
    } else {
      setSelectedTicket(null);
      setNotFoundQuery(query.trim());
      syncUrlQuery(null);
    }
  };

  const handlePickSample = (ticket: PublicLookupTicket) => {
    setQuery(ticket.ticketNumber);
    setSelectedTicket(ticket);
    setNotFoundQuery(null);
    syncUrlQuery(ticket.ticketNumber);
  };

  const handleCopyDeepLink = async () => {
    if (!selectedTicket || typeof window === "undefined") return;
    const shareUrl = `${window.location.origin}/?ticket=${encodeURIComponent(
      selectedTicket.ticketNumber
    )}#lacak-tiket`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // Fallback ignored
    }
  };

  const activeStepIdx = selectedTicket
    ? getStepIndex(selectedTicket.status)
    : 0;

  return (
    <div className="rounded-3xl border border-emerald-300/90 bg-gradient-to-br from-[#D9F99D] via-[#ECFCCB] to-[#CCFBF1] p-6 sm:p-8 lg:p-10">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="space-y-2 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#072620]/20 bg-white/80 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#072620]">
            <Sparkles className="h-3.5 w-3.5 text-[#0D6E5E]" />
            Cek Transparansi Layanan Tanpa Login
          </span>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#072620] sm:text-3xl lg:text-4xl">
            Lacak Status Tiket Laporan Anda Secara Instan
          </h2>
          <p className="mx-auto max-w-2xl text-base leading-relaxed text-[#072620]/80">
            Masukkan nomor tiket (contoh:{" "}
            <span className="font-mono font-semibold text-[#072620]">
              CC-20261119-0001
            </span>
            ) atau kata kunci lokasi untuk melihat progres penanganan, target
            SLA, hingga foto bukti penyelesaian langsung di halaman ini.
          </p>
        </div>

        {/* Capsule Search Input */}
        <form onSubmit={handleLookup} className="mx-auto max-w-2xl">
          <div className="relative flex items-center rounded-full border-2 border-[#072620]/15 bg-white p-1.5 shadow-sm focus-within:border-[#072620]">
            <Search className="ml-4 h-5 w-5 shrink-0 text-zinc-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ketik Nomor Tiket (misal: CC-20261119-0001) atau nama kecamatan..."
              aria-label="Nomor tiket atau kata kunci laporan"
              className="h-11 w-full bg-transparent px-3 text-base text-zinc-950 placeholder:text-zinc-400 focus:outline-none sm:text-base"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedTicket(null);
                  setNotFoundQuery(null);
                  syncUrlQuery(null);
                }}
                aria-label="Bersihkan pencarian"
                className="mr-1 rounded-full p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <Button
              type="submit"
              variant="default"
              size="lg"
              className="h-11 shrink-0 px-6 text-sm sm:text-base"
            >
              Lacak Tiket
            </Button>
          </div>
        </form>

        {/* 1-Click Sample Ticket Chips for Quick Demo / Elderly Ease */}
        {sampleTickets.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm">
            <span className="font-semibold text-[#072620]/80">
              Coba klik tiket contoh:
            </span>
            {sampleTickets.map((item) => {
              const isSelected = selectedTicket?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handlePickSample(item)}
                  className={cn(
                    "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 py-1 font-mono text-xs font-semibold transition-colors",
                    isSelected
                      ? "border-[#072620] bg-[#072620] text-[#D9F99D]"
                      : "border-[#072620]/20 bg-white/85 text-[#072620] hover:bg-white"
                  )}
                >
                  <span>{item.ticketNumber}</span>
                  <span className="font-sans font-normal opacity-75">
                    ({item.districtName.replace("Kecamatan ", "")})
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Result Card */}
        {notFoundQuery && (
          <div className="rounded-2xl border border-amber-300 bg-white p-5 text-center text-sm text-zinc-700">
            Tiket atau kata kunci{" "}
            <span className="font-mono font-semibold text-zinc-950">
              &ldquo;{notFoundQuery}&rdquo;
            </span>{" "}
            tidak ditemukan pada daftar pantauan publik. Pastikan nomor tiket
            sudah terverifikasi atau pilih salah satu tiket contoh di atas.
          </div>
        )}

        {selectedTicket && (
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-zinc-100 px-2.5 py-1 font-mono text-sm font-bold text-zinc-900">
                  {selectedTicket.ticketNumber}
                </span>
                <DomainBadge domain={selectedTicket.categoryDomain} />
                <PriorityBadge priority={selectedTicket.priority} />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={selectedTicket.status} />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCopyDeepLink}
                  className="text-xs"
                >
                  {copiedLink ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#0D6E5E]" />
                      <span>Tautan Disalin</span>
                    </>
                  ) : (
                    <>
                      <Link2 className="h-3.5 w-3.5" />
                      <span>Bagikan Tautan Tiket</span>
                    </>
                  )}
                </Button>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <h3 className="text-lg font-bold text-zinc-950 sm:text-xl">
                {selectedTicket.title}
              </h3>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-zinc-600">
                <span className="inline-flex items-center gap-1.5">
                  <Tag className="h-4 w-4 text-[#0D6E5E]" />
                  {selectedTicket.categoryName}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-[#0D6E5E]" />
                  {selectedTicket.districtName}
                  {selectedTicket.addressDetail
                    ? ` — ${selectedTicket.addressDetail}`
                    : ""}
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs">
                  <Clock className="h-4 w-4 text-zinc-400" />
                  Dilaporkan: {selectedTicket.createdAtLabel}
                </span>
                {selectedTicket.targetDateLabel &&
                  selectedTicket.targetDateLabel !== "—" && (
                    <Badge variant="outline" className="font-mono text-xs">
                      Target SLA: {selectedTicket.targetDateLabel}
                    </Badge>
                  )}
              </div>
            </div>

            {/* 4-Stage Visual Progress Bar */}
            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {STEP_LABELS.map((st, idx) => {
                const isDone = idx <= activeStepIdx;
                return (
                  <div
                    key={st.key}
                    className={cn(
                      "flex items-center gap-2.5 rounded-xl border p-3 text-xs sm:text-sm",
                      isDone
                        ? "border-emerald-200 bg-emerald-50/80 text-emerald-950"
                        : "border-zinc-200 bg-zinc-50 text-zinc-400"
                    )}
                  >
                    <CheckCircle2
                      className={cn(
                        "h-4 w-4 shrink-0",
                        isDone ? "text-emerald-600" : "text-zinc-300"
                      )}
                    />
                    <div>
                      <span className="block font-mono text-[11px] font-bold">
                        TAHAP {st.step}
                      </span>
                      <span className="font-semibold">{st.label}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Resolution Note & Before/After Photos Inline */}
            {(selectedTicket.resolutionNote ||
              selectedTicket.evidenceImageUrl ||
              selectedTicket.resolutionImageUrl) && (
              <div className="mt-5 space-y-4 border-t border-zinc-200/80 pt-5">
                {selectedTicket.resolutionNote && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0D6E5E]">
                      <ShieldCheck className="h-4 w-4" />
                      <span>Catatan Penyelesaian Petugas Lapangan</span>
                      {selectedTicket.resolvedAtLabel &&
                        selectedTicket.resolvedAtLabel !== "—" && (
                          <span className="font-mono font-normal text-zinc-500">
                            • Selesai {selectedTicket.resolvedAtLabel}
                          </span>
                        )}
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-zinc-800">
                      {selectedTicket.resolutionNote}
                    </p>
                  </div>
                )}

                {(selectedTicket.evidenceImageUrl ||
                  selectedTicket.resolutionImageUrl) && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {selectedTicket.evidenceImageUrl && (
                      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50">
                        <div className="flex items-center gap-1.5 border-b border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-700">
                          <Camera className="h-3.5 w-3.5 text-zinc-500" />
                          <span>Foto Kondisi Awal (Before)</span>
                        </div>
                        <div className="aspect-[16/9] w-full bg-zinc-100">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={selectedTicket.evidenceImageUrl}
                            alt={`Bukti awal ${selectedTicket.ticketNumber}`}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      </div>
                    )}
                    {selectedTicket.resolutionImageUrl && (
                      <div className="overflow-hidden rounded-xl border border-emerald-200 bg-emerald-50/30">
                        <div className="flex items-center gap-1.5 border-b border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          <span>Foto Hasil Penanganan (After)</span>
                        </div>
                        <div className="aspect-[16/9] w-full bg-zinc-100">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={selectedTicket.resolutionImageUrl}
                            alt={`Bukti penyelesaian ${selectedTicket.ticketNumber}`}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
