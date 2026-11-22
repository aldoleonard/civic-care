"use client";

import * as React from "react";
import type { CategoryDomain, PriorityLevel, ReportStatus } from "@prisma/client";
import {
  Search,
  CheckCircle2,
  Clock,
  MapPin,
  Tag,
  X,
  Link2,
  Check,
  ShieldCheck,
} from "lucide-react";
import { StatusBadge } from "@/components/reports/status-badge";
import { DomainBadge } from "@/components/reports/domain-badge";
import { PriorityBadge } from "@/components/reports/priority-badge";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
  { key: "SUBMITTED", step: "01", label: "Laporan Masuk" },
  { key: "VERIFIED", step: "02", label: "Diverifikasi" },
  { key: "IN_PROGRESS", step: "03", label: "Dikerjakan" },
  { key: "RESOLVED", step: "04", label: "Selesai" },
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
  const [modalOpen, setModalOpen] = React.useState(false);
  const [copiedLink, setCopiedLink] = React.useState(false);

  const sampleTickets = React.useMemo(() => tickets.slice(0, 3), [tickets]);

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
      setModalOpen(true);
    } else {
      setSelectedTicket(null);
      setNotFoundQuery(ticketParam);
      setModalOpen(true);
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

  const handleCloseModal = (open: boolean) => {
    setModalOpen(open);
    if (!open) {
      syncUrlQuery(null);
    }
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
      setModalOpen(true);
      syncUrlQuery(match.ticketNumber);
    } else {
      setSelectedTicket(null);
      setNotFoundQuery(query.trim());
      setModalOpen(true);
      syncUrlQuery(null);
    }
  };

  const handlePickSample = (ticket: PublicLookupTicket) => {
    setQuery(ticket.ticketNumber);
    setSelectedTicket(ticket);
    setNotFoundQuery(null);
    setModalOpen(true);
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
      // Clipboard write unavailable in non-secure contexts
    }
  };

  const activeStepIdx = selectedTicket
    ? getStepIndex(selectedTicket.status)
    : 0;

  return (
    <div id="lacak-tiket" className="w-full max-w-2xl">
      <label
        htmlFor="ticket-lookup-input"
        className="mb-2.5 block text-sm font-medium text-[#C2CEC8]"
      >
        Sudah pernah melapor? Cek status tiket Anda di sini:
      </label>

      <form
        onSubmit={handleLookup}
        className="squircle-lg flex flex-col gap-2 bg-white p-2 shadow-lg sm:flex-row sm:items-center"
      >
        <div className="relative flex flex-1 items-center">
          <Search
            className="pointer-events-none absolute left-3.5 h-5 w-5 text-[#4A5550]"
            aria-hidden="true"
          />
          <input
            id="ticket-lookup-input"
            type="search"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ketik nomor tiket atau kecamatan (misal: Kedawung)"
            className="squircle-md h-12 min-h-[48px] w-full bg-transparent pl-11 pr-10 text-base text-[#18201D] placeholder:text-[#4A5550]/80 focus:outline-none"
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
              aria-label="Hapus teks pencarian"
              className="squircle-sm absolute right-1.5 flex h-9 w-9 items-center justify-center text-[#4A5550] hover:bg-[#F5F4EE] hover:text-[#18201D]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <Button
          type="submit"
          variant="default"
          size="lg"
          className="min-h-[48px] shrink-0 px-7 text-base"
        >
          Cek Status
        </Button>
      </form>

      {sampleTickets.length > 0 && (
        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <span className="text-sm text-[#C2CEC8]">Coba lihat contoh:</span>
          {sampleTickets.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handlePickSample(item)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-sm font-medium text-white transition-colors hover:border-white/40 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span className="font-mono">{item.ticketNumber}</span>
              <span className="text-[#C2CEC8]">
                · {item.districtName.replace("Kecamatan ", "")}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Centered Modal for Ticket Status & Before/After Proof (Zero Page Layout Shift) */}
      <Dialog
        open={modalOpen}
        onOpenChange={handleCloseModal}
        maxWidthClass="max-w-3xl"
      >
        <DialogContent onClose={() => handleCloseModal(false)}>
          {notFoundQuery ? (
            <div className="py-4">
              <DialogHeader>
                <DialogTitle className="text-xl text-[#18201D]">
                  Tiket Tidak Ditemukan
                </DialogTitle>
              </DialogHeader>
              <p className="mt-3 max-w-[54ch] text-base leading-[1.65] text-[#4A5550]">
                Laporan dengan kata kunci{" "}
                <span className="font-mono font-semibold text-[#18201D]">
                  {notFoundQuery}
                </span>{" "}
                belum ditemukan atau masih menunggu verifikasi petugas.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {sampleTickets.map((item) => (
                  <Button
                    key={item.id}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handlePickSample(item)}
                  >
                    Coba {item.ticketNumber}
                  </Button>
                ))}
              </div>
            </div>
          ) : selectedTicket ? (
            <div>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-[#D8D6CC] bg-[#F5F4EE] px-3.5 py-1 font-mono text-sm font-bold text-[#0E261E]">
                    {selectedTicket.ticketNumber}
                  </span>
                  <DomainBadge domain={selectedTicket.categoryDomain} />
                  <PriorityBadge priority={selectedTicket.priority} />
                  <StatusBadge status={selectedTicket.status} />
                </div>

                <DialogTitle className="mt-3 text-xl leading-[1.3] text-[#18201D] sm:text-2xl">
                  {selectedTicket.title}
                </DialogTitle>
              </DialogHeader>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-b border-[#ECEAE2] pb-5">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#4A5550]">
                  <span className="inline-flex items-center gap-1.5">
                    <Tag className="h-4 w-4 text-[#18201D]" aria-hidden="true" />
                    {selectedTicket.categoryName}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-[#18201D]" aria-hidden="true" />
                    {selectedTicket.districtName}
                    {selectedTicket.addressDetail
                      ? `, ${selectedTicket.addressDetail}`
                      : ""}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-[#4A5550]" aria-hidden="true" />
                    Masuk: {selectedTicket.createdAtLabel}
                  </span>
                  {selectedTicket.targetDateLabel &&
                    selectedTicket.targetDateLabel !== "Belum ditetapkan" && (
                      <Badge variant="secondary" className="text-sm">
                        Target: {selectedTicket.targetDateLabel}
                      </Badge>
                    )}
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCopyDeepLink}
                >
                  {copiedLink ? (
                    <>
                      <Check
                        className="h-4 w-4 text-[#1B614B]"
                        aria-hidden="true"
                      />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Link2 className="h-4 w-4" aria-hidden="true" />
                      <span>Salin Tautan</span>
                    </>
                  )}
                </Button>
              </div>

              {/* 4-Step Progress Tracker */}
              <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {STEP_LABELS.map((st, idx) => {
                  const isDone = idx <= activeStepIdx;
                  return (
                    <div
                      key={st.key}
                      className={cn(
                        "border-t-4 pt-3",
                        isDone ? "border-[#1B614B]" : "border-[#D8D6CC]"
                      )}
                    >
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2
                          className={cn(
                            "h-4 w-4 shrink-0",
                            isDone ? "text-[#1B614B]" : "text-[#9A988E]"
                          )}
                          aria-hidden="true"
                        />
                        <span className="font-mono text-sm font-semibold text-[#4A5550]">
                          {st.step}
                        </span>
                      </div>
                      <p
                        className={cn(
                          "mt-1 text-base font-bold",
                          isDone ? "text-[#18201D]" : "text-[#4A5550]"
                        )}
                      >
                        {st.label}
                      </p>
                    </div>
                  );
                })}
              </div>

              {(selectedTicket.resolutionNote ||
                selectedTicket.evidenceImageUrl ||
                selectedTicket.resolutionImageUrl) && (
                <div className="mt-6 space-y-5 border-t border-[#ECEAE2] pt-5">
                  {selectedTicket.resolutionNote && (
                    <div className="border-l-4 border-[#1B614B] pl-4">
                      <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-[#0E261E]">
                        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                        <span>Catatan Petugas</span>
                        {selectedTicket.resolvedAtLabel &&
                          selectedTicket.resolvedAtLabel !==
                            "Belum ditetapkan" && (
                            <span className="font-normal text-[#4A5550]">
                              (Selesai {selectedTicket.resolvedAtLabel})
                            </span>
                          )}
                      </div>
                      <p className="mt-1.5 max-w-[58ch] text-base leading-[1.65] text-[#18201D]">
                        {selectedTicket.resolutionNote}
                      </p>
                    </div>
                  )}

                  {(selectedTicket.evidenceImageUrl ||
                    selectedTicket.resolutionImageUrl) && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {selectedTicket.evidenceImageUrl && (
                        <div className="squircle-md relative aspect-[16/10] w-full overflow-hidden bg-[#F5F4EE]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={selectedTicket.evidenceImageUrl}
                            alt={`Foto laporan awal tiket ${selectedTicket.ticketNumber}`}
                            width={640}
                            height={400}
                            className="h-full w-full object-cover"
                          />
                          <span className="absolute bottom-3 left-3 rounded-full bg-[#0E261E]/85 px-3 py-1 text-xs font-semibold text-white">
                            Sebelum
                          </span>
                        </div>
                      )}
                      {selectedTicket.resolutionImageUrl && (
                        <div className="squircle-md relative aspect-[16/10] w-full overflow-hidden bg-[#F5F4EE]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={selectedTicket.resolutionImageUrl}
                            alt={`Foto hasil perbaikan tiket ${selectedTicket.ticketNumber}`}
                            width={640}
                            height={400}
                            className="h-full w-full object-cover"
                          />
                          <span className="absolute bottom-3 left-3 rounded-full bg-[#1B614B] px-3 py-1 text-xs font-semibold text-white">
                            Sesudah
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
