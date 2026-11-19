"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { ReportStatus } from "@prisma/client";
import {
  CheckCircle2,
  XCircle,
  Wrench,
  Upload,
  Lock,
  Loader2,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";
import {
  getAllowedNextStatuses,
  isTerminalStatus,
} from "@/lib/ticket-fsm";
import {
  verifyReportAction,
  startProgressReportAction,
} from "@/actions/officer-actions";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { RejectReportDialog } from "@/components/petugas/reject-report-dialog";
import { ResolveReportDialog } from "@/components/petugas/resolve-report-dialog";

export interface OfficerActionPanelProps {
  reportId: string;
  ticketNumber: string;
  currentStatus: ReportStatus;
}

export function OfficerActionPanel({
  reportId,
  ticketNumber,
  currentStatus,
}: OfficerActionPanelProps) {
  const router = useRouter();
  const allowedNext = getAllowedNextStatuses(currentStatus);
  const terminal = isTerminalStatus(currentStatus);

  const [verifyDialogOpen, setVerifyDialogOpen] = React.useState(false);
  const [verifyNote, setVerifyNote] = React.useState("");
  const [progressNote, setProgressNote] = React.useState("");
  const [rejectDialogOpen, setRejectDialogOpen] = React.useState(false);
  const [resolveDialogOpen, setResolveDialogOpen] = React.useState(false);

  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [isVerifyPending, startVerifyTransition] = React.useTransition();
  const [isProgressPending, startProgressTransition] = React.useTransition();

  const handleMutationSuccess = (message: string) => {
    setFeedback({ type: "success", text: message });
    router.refresh();
  };

  const handleConfirmVerify = () => {
    setFeedback(null);
    startVerifyTransition(async () => {
      const result = await verifyReportAction({
        reportId,
        note: verifyNote.trim() || undefined,
      });

      if (!result.success) {
        setFeedback({
          type: "error",
          text: result.error ?? "Gagal memverifikasi laporan.",
        });
        return;
      }

      setVerifyDialogOpen(false);
      setVerifyNote("");
      handleMutationSuccess(
        result.message ?? "Laporan berhasil diverifikasi."
      );
    });
  };

  const handleStartProgress = () => {
    setFeedback(null);
    startProgressTransition(async () => {
      const result = await startProgressReportAction({
        reportId,
        note: progressNote.trim() || undefined,
      });

      if (!result.success) {
        setFeedback({
          type: "error",
          text: result.error ?? "Gagal memulai penanganan lapangan.",
        });
        return;
      }

      setProgressNote("");
      handleMutationSuccess(
        result.message ?? "Status laporan diperbarui menjadi Sedang Ditangani."
      );
    });
  };

  return (
    <div className="space-y-4">
      {feedback && (
        <Alert
          variant={feedback.type === "success" ? "success" : "destructive"}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          <AlertDescription>{feedback.text}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader className="border-b border-zinc-200/80 bg-zinc-50/80 pb-3.5">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-sm font-semibold text-zinc-950">
              Panel Aksi Petugas
            </CardTitle>
            <span className="font-mono text-[11px] font-medium text-zinc-500">
              FSM Guard Aktif
            </span>
          </div>
          <CardDescription>
            Hanya transisi status yang sah secara State Machine yang ditampilkan
            dan diizinkan oleh server.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4 pt-4">
          {terminal ? (
            <div className="rounded-md border border-zinc-200 bg-zinc-50/80 p-4 text-center">
              <div className="mx-auto mb-2.5 flex h-9 w-9 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-500">
                <Lock className="h-4 w-4" />
              </div>
              <p className="text-xs font-semibold text-zinc-950">
                Status Final — Terkunci Permanen
              </p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                Tiket ini telah ditutup secara permanen ({currentStatus}) dan
                tidak dapat dimodifikasi lagi. Seluruh histori tercatat di Audit
                Log.
              </p>
            </div>
          ) : (
            <>
              {/* SUBMITTED Actions: VERIFIED or REJECTED */}
              {allowedNext.includes("VERIFIED") && (
                <div className="space-y-2.5">
                  <p className="text-xs leading-relaxed text-zinc-600">
                    Tinjau foto bukti warga dan titik koordinat lokasi. Jika
                    valid sebagai masalah fasilitas publik, lanjutkan ke tahap
                    verifikasi.
                  </p>
                  <Button
                    type="button"
                    variant="primary"
                    className="w-full"
                    onClick={() => setVerifyDialogOpen(true)}
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>Verifikasi Laporan</span>
                  </Button>
                </div>
              )}

              {allowedNext.includes("REJECTED") && (
                <Button
                  type="button"
                  variant="destructiveOutline"
                  className="w-full"
                  onClick={() => setRejectDialogOpen(true)}
                >
                  <XCircle className="h-4 w-4" />
                  <span>Tolak Laporan</span>
                </Button>
              )}

              {/* VERIFIED Action: IN_PROGRESS */}
              {allowedNext.includes("IN_PROGRESS") && (
                <div className="space-y-3">
                  <p className="text-xs leading-relaxed text-zinc-600">
                    Laporan telah terverifikasi. Tugaskan tim lapangan dan ubah
                    status menjadi Sedang Ditangani saat pengerjaan dimulai.
                  </p>
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="progressNote"
                      className="text-xs font-medium text-zinc-700"
                    >
                      Catatan Penugasan Lapangan (Opsional)
                    </Label>
                    <Textarea
                      id="progressNote"
                      rows={3}
                      disabled={isProgressPending}
                      value={progressNote}
                      onChange={(e) => setProgressNote(e.target.value)}
                      placeholder="Contoh: Regu perbaikan jalan menuju lokasi bersama armada hotmix."
                    />
                  </div>
                  <Button
                    type="button"
                    variant="default"
                    className="w-full"
                    disabled={isProgressPending}
                    onClick={handleStartProgress}
                  >
                    {isProgressPending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Memperbarui Status...</span>
                      </>
                    ) : (
                      <>
                        <Wrench className="h-4 w-4" />
                        <span>Mulai Penanganan (In Progress)</span>
                      </>
                    )}
                  </Button>
                </div>
              )}

              {/* IN_PROGRESS Action: RESOLVED */}
              {allowedNext.includes("RESOLVED") && (
                <div className="space-y-3">
                  <p className="text-xs leading-relaxed text-zinc-600">
                    Setelah perbaikan fisik di lokasi selesai, unggah foto bukti
                    penyelesaian (maks 2MB) beserta catatan tindakan untuk
                    menutup tiket.
                  </p>
                  <Button
                    type="button"
                    variant="emerald"
                    className="w-full"
                    onClick={() => setResolveDialogOpen(true)}
                  >
                    <Upload className="h-4 w-4" />
                    <span>Selesaikan Laporan &amp; Unggah Bukti</span>
                  </Button>
                </div>
              )}
            </>
          )}

          {/* Allowed Transitions Telemetry Footer */}
          <div className="border-t border-zinc-200/80 pt-3">
            <p className="text-[11px] font-medium text-zinc-500">
              Transisi Berikutnya yang Diizinkan:
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {allowedNext.length > 0 ? (
                allowedNext.map((nextState) => (
                  <span
                    key={nextState}
                    className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[11px] text-zinc-700"
                  >
                    {currentStatus} → {nextState}
                  </span>
                ))
              ) : (
                <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[11px] text-zinc-400">
                  NONE (TERMINAL STATE)
                </span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Verification Confirmation Dialog */}
      <Dialog
        open={verifyDialogOpen}
        onOpenChange={(open) => !isVerifyPending && setVerifyDialogOpen(open)}
      >
        <DialogContent
          onClose={() => !isVerifyPending && setVerifyDialogOpen(false)}
        >
          <DialogHeader>
            <div className="mb-1 flex items-center gap-2">
              <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 font-mono text-[11px] font-medium text-sky-700">
                {ticketNumber}
              </span>
              <span className="font-mono text-[11px] text-zinc-400">
                SUBMITTED → VERIFIED
              </span>
            </div>
            <DialogTitle>Konfirmasi Verifikasi Laporan</DialogTitle>
            <DialogDescription>
              Tiket akan masuk ke antrean Siap Ditangani dan tercatat pada
              riwayat audit atas nama Anda.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 space-y-1.5">
            <Label
              htmlFor="verifyNote"
              className="text-xs font-medium text-zinc-700"
            >
              Catatan Verifikasi (Opsional)
            </Label>
            <Textarea
              id="verifyNote"
              rows={3}
              disabled={isVerifyPending}
              value={verifyNote}
              onChange={(e) => setVerifyNote(e.target.value)}
              placeholder="Kosongkan untuk memakai catatan standar: 'Laporan diverifikasi valid oleh petugas lapangan.'"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isVerifyPending}
              onClick={() => setVerifyDialogOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="primary"
              disabled={isVerifyPending}
              onClick={handleConfirmVerify}
            >
              {isVerifyPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Memverifikasi...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  <span>Konfirmasi Verifikasi</span>
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Rejection Dialog */}
      <RejectReportDialog
        open={rejectDialogOpen}
        onOpenChange={setRejectDialogOpen}
        reportId={reportId}
        ticketNumber={ticketNumber}
        onSuccess={handleMutationSuccess}
      />

      {/* Resolution Dialog */}
      <ResolveReportDialog
        open={resolveDialogOpen}
        onOpenChange={setResolveDialogOpen}
        reportId={reportId}
        ticketNumber={ticketNumber}
        onSuccess={handleMutationSuccess}
      />
    </div>
  );
}
