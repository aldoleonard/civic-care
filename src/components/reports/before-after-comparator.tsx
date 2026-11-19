import type { ReportStatus } from "@prisma/client";
import { Clock, ShieldAlert } from "lucide-react";
import { formatDateTimeWIB } from "@/lib/status-config";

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
  const isResolvedWithPhoto = status === "RESOLVED" && Boolean(resolutionImageUrl);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Left: Citizen Evidence Photo (BEFORE) */}
        <div className="overflow-hidden rounded-lg border border-zinc-200/80 bg-white">
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={evidenceImageUrl}
              alt={`Bukti awal warga: ${title}`}
              className="h-full w-full object-cover"
            />
            <span className="absolute left-2.5 top-2.5 rounded-md bg-zinc-950/85 px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
              BUKTI WARGA
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-zinc-200/80 bg-zinc-50/80 px-3 py-2 text-xs">
            <span className="truncate font-medium text-zinc-700">
              {reporterName}
            </span>
            <span className="shrink-0 font-mono text-[11px] tabular-nums text-zinc-500">
              {formatDateTimeWIB(createdAt)}
            </span>
          </div>
        </div>

        {/* Right: Resolution Evidence Photo (AFTER) */}
        {isResolvedWithPhoto && resolutionImageUrl ? (
          <div className="overflow-hidden rounded-lg border border-emerald-200 bg-white">
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resolutionImageUrl}
                alt={`Bukti penyelesaian petugas: ${title}`}
                className="h-full w-full object-cover"
              />
              <span className="absolute left-2.5 top-2.5 rounded-md bg-emerald-700/90 px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
                BUKTI PENYELESAIAN
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-emerald-200/70 bg-emerald-50/50 px-3 py-2 text-xs">
              <span className="truncate font-medium text-emerald-900">
                {officerName ?? "Petugas Lapangan"}
              </span>
              <span className="shrink-0 font-mono text-[11px] tabular-nums text-emerald-700">
                {formatDateTimeWIB(resolvedAt ?? null)}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex flex-col justify-between overflow-hidden rounded-lg border border-dashed border-zinc-300 bg-zinc-50/70">
            <div className="flex aspect-[16/10] flex-col items-center justify-center p-6 text-center">
              {status === "REJECTED" ? (
                <>
                  <div className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-md border border-rose-200 bg-rose-50 text-rose-600">
                    <ShieldAlert className="h-4 w-4" />
                  </div>
                  <p className="text-xs font-semibold text-zinc-900">
                    Tiket Ditolak pada Tahap Verifikasi
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-zinc-500">
                    Tidak ada dokumentasi penyelesaian karena laporan tidak
                    dilanjutkan ke pengerjaan lapangan.
                  </p>
                </>
              ) : (
                <>
                  <div className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-400">
                    <Clock className="h-4 w-4" />
                  </div>
                  <p className="text-xs font-semibold text-zinc-900">
                    Menunggu Bukti Penyelesaian Lapangan
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-zinc-500">
                    Foto hasil perbaikan dari petugas akan muncul berdampingan
                    di sini setelah tiket berstatus Selesai Ditangani.
                  </p>
                </>
              )}
            </div>
            <div className="border-t border-zinc-200/80 bg-zinc-100/60 px-3 py-2 font-mono text-[11px] text-zinc-400">
              BUKTI PENYELESAIAN • BELUM TERSEDIA
            </div>
          </div>
        )}
      </div>

      {status === "RESOLVED" && resolutionNote && (
        <div className="rounded-md border border-emerald-200 bg-emerald-50/60 px-3.5 py-2.5 text-xs leading-relaxed text-emerald-900">
          <span className="font-semibold">Catatan Penyelesaian Petugas: </span>
          <span>{resolutionNote}</span>
        </div>
      )}
    </div>
  );
}
