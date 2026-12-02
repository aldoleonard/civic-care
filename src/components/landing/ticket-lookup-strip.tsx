"use client";

import * as React from "react";
import type { CategoryDomain, PriorityLevel, ReportStatus } from "@prisma/client";
import {
  Search,
  CheckCircle2,
  X,
  Link2,
  Check,
  ShieldCheck,
  FileText,
  Wrench,
  ImageIcon,
} from "lucide-react";
import { REPORT_STATUS_CONFIG, PRIORITY_LEVEL_CONFIG } from "@/lib/status-meta";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  centered?: boolean;
}

const STEP_LABELS: Array<{
  key: ReportStatus;
  step: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { key: "SUBMITTED", step: "01", label: "Laporan Masuk", icon: FileText },
  { key: "VERIFIED", step: "02", label: "Diverifikasi", icon: ShieldCheck },
  { key: "IN_PROGRESS", step: "03", label: "Dikerjakan", icon: Wrench },
  { key: "RESOLVED", step: "04", label: "Selesai", icon: CheckCircle2 },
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

export function TicketLookupStrip({
  tickets,
  centered = false,
}: TicketLookupStripProps) {
  const [query, setQuery] = React.useState("");
  const [selectedTicket, setSelectedTicket] =
    React.useState<PublicLookupTicket | null>(null);
  const [notFoundQuery, setNotFoundQuery] = React.useState<string | null>(null);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [copiedLink, setCopiedLink] = React.useState(false);

  const sampleTickets = React.useMemo(() => {
    const resolvedWithBothPhotos = tickets.find(
      (t) =>
        t.status === "RESOLVED" &&
        Boolean(t.evidenceImageUrl) &&
        Boolean(t.resolutionImageUrl)
    );
    const inProgress = tickets.find(
      (t) => t.status === "IN_PROGRESS" && t.id !== resolvedWithBothPhotos?.id
    );
    const verified = tickets.find(
      (t) =>
        t.status === "VERIFIED" &&
        t.id !== resolvedWithBothPhotos?.id &&
        t.id !== inProgress?.id
    );

    const picked = [resolvedWithBothPhotos, inProgress, verified].filter(
      (t): t is PublicLookupTicket => Boolean(t)
    );
    if (picked.length < 3) {
      for (const t of tickets) {
        if (picked.length >= 3) break;
        if (!picked.some((p) => p.id === t.id)) {
          picked.push(t);
        }
      }
    }
    return picked;
  }, [tickets]);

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
  const selectedStatusCfg = selectedTicket
    ? REPORT_STATUS_CONFIG[selectedTicket.status]
    : null;
  const selectedPriorityCfg = selectedTicket
    ? PRIORITY_LEVEL_CONFIG[selectedTicket.priority]
    : null;

  return (
    <div
      id="lacak-tiket"
      className={cn("w-full max-w-2xl", centered && "mx-auto text-center")}
    >
      <label
        htmlFor="ticket-lookup-input"
        className="mb-2 block text-xs font-medium text-[#C2CEC8] sm:text-sm"
      >
        Sudah pernah melapor? Cek status tiket Anda di sini:
      </label>

      <form
        onSubmit={handleLookup}
        className="squircle-lg flex flex-col gap-1.5 bg-white p-1.5 text-left shadow-lg sm:flex-row sm:items-center"
      >
        <div className="relative flex flex-1 items-center">
          <Search
            className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#4A5550]"
            aria-hidden="true"
          />
          <input
            id="ticket-lookup-input"
            type="text"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ketik nomor tiket atau kecamatan (misal: Kedawung)"
            className="squircle-md h-11 min-h-[44px] w-full bg-transparent pl-10 pr-10 text-sm text-[#18201D] placeholder:text-[#4A5550]/80 focus:outline-none sm:text-[15px]"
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
              className="absolute right-1.5 flex h-8 w-8 items-center justify-center rounded-full text-[#4A5550] transition-colors hover:bg-[#F4F7F5] hover:text-[#18201D]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <Button
          type="submit"
          variant="default"
          size="default"
          className="min-h-[44px] shrink-0 px-5 text-sm sm:min-h-[40px]"
        >
          Cek Status
        </Button>
      </form>

      {sampleTickets.length > 0 && (
        <div
          className={cn(
            "mt-3.5 flex flex-wrap items-center gap-1.5",
            centered && "justify-center"
          )}
        >
          <span className="text-xs text-[#C2CEC8] sm:text-sm">Coba lihat contoh:</span>
          {sampleTickets.map((item) => {
            const statusLabel = REPORT_STATUS_CONFIG[item.status]?.label ?? "";
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handlePickSample(item)}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-[#2A5244] bg-[#14362B] px-3 py-1 text-xs font-medium text-white transition-colors hover:border-[#1B614B] hover:bg-[#1B614B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span className="font-mono">{item.ticketNumber}</span>
                <span aria-hidden="true" className="text-[#8AB8A2]">
                  ·
                </span>
                <span className="text-[#E8ECE9]">{statusLabel}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Spacious Responsive Editorial Ticket Detail Modal (Zero Shift, Zero Scrollbar) */}
      <Dialog
        open={modalOpen}
        onOpenChange={handleCloseModal}
        maxWidthClass="max-w-4xl"
        mobileFullscreen
      >
        <DialogContent
          onClose={() => handleCloseModal(false)}
          mobileFullscreen
          className="p-0"
        >
          {notFoundQuery ? (
            <DialogBody className="p-6 sm:p-8">
              <DialogHeader>
                <DialogTitle className="text-2xl text-[#18201D]">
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
              <div className="mt-6 flex flex-wrap gap-2.5">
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
            </DialogBody>
          ) : selectedTicket && selectedStatusCfg && selectedPriorityCfg ? (
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
              {/* Fixed Header Band (Outside Body Scrollbar) */}
              <DialogHeader className="space-y-2 border-b border-[#DCE4DF] bg-white px-5 pb-4 pt-5 sm:px-7 sm:pt-6">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm">
                  <span className="font-mono font-bold text-[#0E261E]">
                    {selectedTicket.ticketNumber}
                  </span>
                  <span className="inline-flex items-center gap-2 font-semibold text-[#18201D]">
                    <span
                      aria-hidden="true"
                      className="inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full"
                      style={{ backgroundColor: selectedStatusCfg.hex }}
                    />
                    {selectedStatusCfg.label}
                  </span>
                  <span className="font-medium text-[#4A5550]">
                    Prioritas {selectedPriorityCfg.label}
                  </span>
                </div>

                <DialogTitle className="max-w-[44ch] text-xl leading-[1.28] text-[#18201D] sm:text-2xl">
                  {selectedTicket.title}
                </DialogTitle>
              </DialogHeader>

              {/* Scrollable Middle Body Only (Scrollbar lives strictly between Header & Footer) */}
              <DialogBody className="space-y-4 px-5 py-5 sm:space-y-5 sm:px-7 sm:py-6">

                {/* Band 2: Full-Width 4-Step Progress Rail */}
                <div>
                  <p className="mb-3 text-sm font-bold text-[#18201D]">
                    Progres Penanganan
                  </p>
                  <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                    {STEP_LABELS.map((st, idx) => {
                      const isDone = idx <= activeStepIdx;
                      const StepIcon = st.icon;
                      return (
                        <div
                          key={st.key}
                          className={cn(
                            "border-t-2 pt-2.5",
                            isDone ? "border-[#1B614B]" : "border-[#DCE4DF]"
                          )}
                        >
                          <div className="flex items-center gap-2">
                            <StepIcon
                              className={cn(
                                "h-[18px] w-[18px] shrink-0",
                                isDone ? "text-[#1B614B]" : "text-[#8C9993]"
                              )}
                              aria-hidden="true"
                            />
                            <span
                              className={cn(
                                "font-mono text-base font-bold",
                                isDone ? "text-[#1B614B]" : "text-[#8C9993]"
                              )}
                            >
                              {st.step}
                            </span>
                          </div>
                          <p
                            className={cn(
                              "mt-1 text-sm leading-[1.35]",
                              isDone
                                ? "font-bold text-[#18201D]"
                                : "font-medium text-[#6B7671]"
                            )}
                          >
                            {st.label}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Band 3: 4-Column Horizontal Metadata Strip */}
                <dl className="grid grid-cols-2 gap-x-6 gap-y-3.5 border-t border-[#DCE4DF] pt-4 lg:grid-cols-4">
                  <div>
                    <dt className="text-sm font-medium text-[#4A5550]">
                      Wilayah &amp; Lokasi
                    </dt>
                    <dd className="mt-0.5 text-sm font-bold leading-[1.45] text-[#18201D]">
                      {selectedTicket.districtName}
                      {selectedTicket.addressDetail && (
                        <span className="mt-0.5 block font-normal text-[#4A5550]">
                          {selectedTicket.addressDetail}
                        </span>
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-[#4A5550]">
                      Kategori Layanan
                    </dt>
                    <dd className="mt-0.5 text-sm font-bold leading-[1.45] text-[#18201D]">
                      {selectedTicket.categoryName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-[#4A5550]">
                      Laporan Masuk
                    </dt>
                    <dd className="mt-0.5 text-sm font-bold tabular-nums text-[#18201D]">
                      {selectedTicket.createdAtLabel}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-[#4A5550]">
                      Target Penyelesaian
                    </dt>
                    <dd className="mt-0.5 text-sm font-bold tabular-nums text-[#18201D]">
                      {selectedTicket.targetDateLabel ?? "Menunggu jadwal"}
                    </dd>
                  </div>
                </dl>

                {/* Officer Resolution Note (if resolved) */}
                {selectedTicket.resolutionNote && (
                  <div className="border-l-2 border-[#1B614B] pl-4">
                    <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-[#0E261E]">
                      <ShieldCheck
                        className="h-4 w-4 text-[#1B614B]"
                        aria-hidden="true"
                      />
                      <span>Catatan Petugas</span>
                      {selectedTicket.resolvedAtLabel &&
                        selectedTicket.resolvedAtLabel !==
                          "Belum ditetapkan" && (
                          <span className="font-normal text-[#4A5550]">
                            (Selesai {selectedTicket.resolvedAtLabel})
                          </span>
                        )}
                    </div>
                    <p className="mt-1 max-w-none text-sm leading-[1.55] text-[#18201D]">
                      {selectedTicket.resolutionNote}
                    </p>
                  </div>
                )}

                {/* Band 4: Side-by-Side Before & After Field Evidence Photos */}
                <div className="grid grid-cols-1 gap-4 border-t border-[#DCE4DF] pt-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#4A5550]">
                      <span
                        aria-hidden="true"
                        className="inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full bg-[#64748B]"
                      />
                      <span>Foto Laporan (Sebelum)</span>
                    </div>
                    {selectedTicket.evidenceImageUrl ? (
                      <div className="squircle-md aspect-[16/9] w-full overflow-hidden bg-[#F4F7F5]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={selectedTicket.evidenceImageUrl}
                          alt={`Foto laporan awal tiket ${selectedTicket.ticketNumber}`}
                          width={640}
                          height={360}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="squircle-md flex aspect-[16/9] items-center justify-center border border-dashed border-[#CBD5CE] bg-[#F8FAF8] p-5 text-center">
                        <p className="text-sm text-[#4A5550]">
                          Tidak ada lampiran foto awal.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#14362B]">
                      <span
                        aria-hidden="true"
                        className={cn(
                          "inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full",
                          selectedTicket.resolutionImageUrl
                            ? "bg-[#1B614B]"
                            : "bg-[#CBD5CE]"
                        )}
                      />
                      <span>Foto Perbaikan (Sesudah)</span>
                    </div>

                    {selectedTicket.resolutionImageUrl ? (
                      <div className="squircle-md aspect-[16/9] w-full overflow-hidden bg-[#F4F7F5]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={selectedTicket.resolutionImageUrl}
                          alt={`Foto hasil perbaikan tiket ${selectedTicket.ticketNumber}`}
                          width={640}
                          height={360}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="squircle-md flex aspect-[16/9] flex-col items-center justify-center gap-3 border border-dashed border-[#CBD5CE] bg-[#F8FAF8] px-6 text-center">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#6B7671] ring-1 ring-[#DCE4DF]">
                          <ImageIcon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <p className="max-w-[30ch] text-sm leading-[1.5] text-[#4A5550]">
                          Foto bukti selesai akan tampil di sini setelah petugas
                          menuntaskan penanganan.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </DialogBody>

              {/* Fixed Footer Band (Outside Body Scrollbar) */}
              <div className="shrink-0 flex flex-col items-stretch justify-between gap-3 border-t border-[#DCE4DF] bg-white px-5 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] pt-4 sm:flex-row sm:items-center sm:px-7 sm:py-4">
                <span className="text-sm text-[#4A5550]">
                  Identitas pelapor disembunyikan demi privasi warga.
                </span>
                <button
                  type="button"
                  onClick={handleCopyDeepLink}
                  className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#DCE4DF] bg-white px-5 text-sm font-semibold text-[#18201D] transition-colors hover:border-[#1B614B] hover:text-[#1B614B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B] sm:w-auto"
                >
                  {copiedLink ? (
                    <>
                      <Check
                        className="h-4 w-4 text-[#1B614B]"
                        aria-hidden="true"
                      />
                      <span>Tautan Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Link2 className="h-4 w-4" aria-hidden="true" />
                      <span>Salin Tautan Tiket</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
