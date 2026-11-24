import type { ReportStatus } from "@prisma/client";
import { Clock, ShieldAlert, ShieldCheck } from "lucide-react";
import { formatDateTimeWIB } from "@/lib/status-meta";

export interface BeforeAfterPhotoComparatorProps {
  status: ReportStatus;
  title: string;
  evidenceImageUrl: string;
  resolutionImageUrl?: string | null;
  reporterName: string;
  officerName?: string | null;
  createdAt: Date | string;
  resolvedAt?: Date | string | null;
  resolutionNote?: string | null;
}

function formatShortName(raw: string): string {
  return raw.replace(/\s*\([^)]*\)\s*/g, "").trim() || raw;
}

export function BeforeAfterPhotoComparator({
  status,
  title,
  evidenceImageUrl,
  resolutionImageUrl,
  reporterName,
  officerName,
  createdAt,
  resolvedAt,
  resolutionNote,
}: BeforeAfterPhotoComparatorProps) {
  const isResolvedWithPhoto =
    status === "RESOLVED" && Boolean(resolutionImageUrl);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Left: Citizen Evidence Photo (BEFORE) */}
        <figure className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-sm">
            <span className="inline-flex items-center gap-2 font-semibold text-[#18201D]">
              <span
                aria-hidden="true"
                className="inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full bg-[#64748B]"
              />
              <span>Foto Laporan (Sebelum)</span>
            </span>
          </div>

          <div className="squircle-md aspect-[16/10] w-full overflow-hidden bg-[#F4F7F5] ring-1 ring-[#DCE4DF]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={evidenceImageUrl}
              alt={`Bukti awal warga: ${title}`}
              className="h-full w-full object-cover"
            />
          </div>

          <figcaption className="flex flex-wrap items-center gap-2 text-sm text-[#4A5550]">
            <span className="font-medium text-[#18201D]">
              {formatShortName(reporterName)}
            </span>
            <span aria-hidden="true" className="text-[#9AA8A1]">
              ·
            </span>
            <span className="tabular-nums">{formatDateTimeWIB(createdAt)}</span>
          </figcaption>
        </figure>

        {/* Right: Resolution Evidence Photo (AFTER) */}
        <figure className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-sm">
            <span className="inline-flex items-center gap-2 font-semibold text-[#14362B]">
              <span
                aria-hidden="true"
                className={`inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full ${
                  isResolvedWithPhoto ? "bg-[#1B614B]" : "bg-[#CBD5CE]"
                }`}
              />
              <span>Foto Perbaikan (Sesudah)</span>
            </span>
          </div>

          {isResolvedWithPhoto && resolutionImageUrl ? (
            <>
              <div className="squircle-md aspect-[16/10] w-full overflow-hidden bg-[#F4F7F5] ring-1 ring-[#1B614B]/30">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={resolutionImageUrl}
                  alt={`Bukti penyelesaian petugas: ${title}`}
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="flex flex-wrap items-center gap-2 text-sm text-[#4A5550]">
                <span className="font-medium text-[#14362B]">
                  {formatShortName(officerName ?? "Petugas Lapangan")}
                </span>
                <span aria-hidden="true" className="text-[#9AA8A1]">
                  ·
                </span>
                <span className="tabular-nums">
                  {formatDateTimeWIB(resolvedAt ?? null)}
                </span>
              </figcaption>
            </>
          ) : (
            <>
              <div className="squircle-md flex aspect-[16/10] flex-col items-center justify-center border border-dashed border-[#CBD5CE] bg-[#F8FAF8] px-6 text-center">
                {status === "REJECTED" ? (
                  <>
                    <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#B91C1C] ring-1 ring-[#FECACA]">
                      <ShieldAlert className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <p className="text-sm font-semibold text-[#18201D]">
                      Laporan Ditolak pada Verifikasi
                    </p>
                    <p className="mt-1 max-w-[34ch] text-sm leading-[1.55] text-[#4A5550]">
                      Tidak ada foto perbaikan karena laporan tidak dilanjutkan
                      ke lapangan.
                    </p>
                  </>
                ) : (
                  <>
                    <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#6B7671] ring-1 ring-[#DCE4DF]">
                      <Clock className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <p className="text-sm font-semibold text-[#18201D]">
                      Menunggu Bukti Penyelesaian
                    </p>
                    <p className="mt-1 max-w-[34ch] text-sm leading-[1.55] text-[#4A5550]">
                      Foto hasil perbaikan akan tampil di sini setelah penanganan
                      selesai.
                    </p>
                  </>
                )}
              </div>
              <figcaption className="text-sm text-[#6B7671]">
                {status === "REJECTED"
                  ? "Penanganan ditutup"
                  : "Belum ada foto perbaikan"}
              </figcaption>
            </>
          )}
        </figure>
      </div>

      {status === "RESOLVED" && resolutionNote && (
        <div className="border-l-2 border-[#1B614B] pl-4">
          <p className="inline-flex items-center gap-2 text-sm font-bold text-[#14362B]">
            <ShieldCheck className="h-4 w-4 text-[#1B614B]" aria-hidden="true" />
            <span>Catatan Penyelesaian Petugas</span>
          </p>
          <p className="mt-1 max-w-none text-sm leading-[1.6] text-[#18201D]">
            {resolutionNote}
          </p>
        </div>
      )}
    </div>
  );
}
