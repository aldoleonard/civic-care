"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { PriorityLevel, ReportStatus } from "@prisma/client";
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Lock,
  ShieldCheck,
  Upload,
  XCircle,
} from "lucide-react";
import { getAllowedNextStatuses, isTerminalStatus } from "@/lib/ticket-fsm";
import { REPORT_STATUS_CONFIG } from "@/lib/status-meta";
import { startProgressReportAction } from "@/actions/officer-actions";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { VerifyTriageDialog } from "@/components/petugas/verify-triage-dialog";
import { RejectReportDialog } from "@/components/petugas/reject-report-dialog";
import { ResolveReportDialog } from "@/components/petugas/resolve-report-dialog";

export interface OfficerActionPanelProps {
  reportId: string;
  ticketNumber: string;
  currentStatus: ReportStatus;
  currentPriority: PriorityLevel;
}

export function OfficerActionPanel({
  reportId,
  ticketNumber,
  currentStatus,
  currentPriority,
}: OfficerActionPanelProps) {
  const router = useRouter();
  const allowedNext = getAllowedNextStatuses(currentStatus);
  const terminal = isTerminalStatus(currentStatus);
  const currentStatusLabel = REPORT_STATUS_CONFIG[currentStatus].label;

  const [verifyDialogOpen, setVerifyDialogOpen] = React.useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = React.useState(false);
  const [resolveDialogOpen, setResolveDialogOpen] = React.useState(false);
  const [progressNote, setProgressNote] = React.useState("");

  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [isProgressPending, startProgressTransition] = React.useTransition();

  const handleMutationSuccess = (message: string) => {
    setFeedback({ type: "success", text: message });
    router.refresh();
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
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          ) : (
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
          )}
          <AlertDescription>{feedback.text}</AlertDescription>
        </Alert>
      )}

      <div className="squircle-lg border border-[#DCE4DF] bg-white p-6">
        <div className="space-y-1.5 border-b border-[#EEF2EF] pb-4">
          <h2 className="font-display text-lg font-bold text-[#18201D]">
            Tindakan Petugas
          </h2>
          <p className="text-sm leading-[1.55] text-[#4A5550]">
            Lanjutkan tahapan laporan sesuai alur penanganan resmi.
          </p>
        </div>

        <div className="mt-5 space-y-4">
          {terminal ? (
            <div className="squircle-md bg-[#F8FAF8] p-5 text-center">
              <span className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#4A5550] ring-1 ring-[#DCE4DF]">
                <Lock className="h-4 w-4" aria-hidden="true" />
              </span>
              <p className="text-sm font-bold text-[#18201D]">
                Status Final ({currentStatusLabel})
              </p>
              <p className="mt-1 text-sm leading-[1.55] text-[#4A5550]">
                Laporan ini sudah ditutup secara permanen dan seluruh catatan
                tersimpan di riwayat penanganan.
              </p>
            </div>
          ) : (
            <>
              {/* SUBMITTED: Verify (with Priority & SLA) or Reject */}
              {allowedNext.includes("VERIFIED") && (
                <div className="space-y-3">
                  <p className="text-sm leading-[1.55] text-[#4A5550]">
                    Periksa foto bukti dan titik lokasi. Jika valid, tetapkan
                    prioritas dan tenggat SLA untuk mulai ditangani.
                  </p>
                  <Button
                    type="button"
                    variant="default"
                    className="min-h-11 w-full text-sm"
                    onClick={() => setVerifyDialogOpen(true)}
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Verifikasi &amp; Tetapkan Prioritas</span>
                  </Button>
                </div>
              )}

              {allowedNext.includes("REJECTED") && (
                <button
                  type="button"
                  onClick={() => setRejectDialogOpen(true)}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-[#FECACA] bg-white px-5 text-sm font-semibold text-[#B91C1C] transition-colors hover:border-[#FCA5A5] hover:bg-[#FEF2F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
                >
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Tolak Laporan</span>
                </button>
              )}

              {/* VERIFIED: Start Field Progress */}
              {allowedNext.includes("IN_PROGRESS") && (
                <div className="space-y-4">
                  <p className="text-sm leading-[1.55] text-[#4A5550]">
                    Laporan sudah terverifikasi. Ubah status saat tim lapangan
                    mulai bergerak ke lokasi.
                  </p>
                  <div className="space-y-2">
                    <Label
                      htmlFor="progressNote"
                      className="text-sm font-semibold text-[#18201D]"
                    >
                      Catatan Penugasan{" "}
                      <span className="font-normal text-[#6B7671]">
                        (Opsional)
                      </span>
                    </Label>
                    <Textarea
                      id="progressNote"
                      rows={3}
                      disabled={isProgressPending}
                      value={progressNote}
                      onChange={(e) => setProgressNote(e.target.value)}
                      placeholder="Contoh: Tim lapangan menuju lokasi bersama peralatan perbaikan."
                      className="squircle-md border-[#DCE4DF] text-sm focus-visible:ring-[#1B614B]"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="default"
                    className="min-h-11 w-full text-sm"
                    disabled={isProgressPending}
                    onClick={handleStartProgress}
                  >
                    {isProgressPending ? (
                      <>
                        <Loader2
                          className="h-4 w-4 animate-spin"
                          aria-hidden="true"
                        />
                        <span>Memperbarui Status...</span>
                      </>
                    ) : (
                      <>
                        <Activity className="h-4 w-4" aria-hidden="true" />
                        <span>Mulai Penanganan Lapangan</span>
                      </>
                    )}
                  </Button>
                </div>
              )}

              {/* IN_PROGRESS: Resolve with Mandatory Proof Photo */}
              {allowedNext.includes("RESOLVED") && (
                <div className="space-y-4">
                  <p className="text-sm leading-[1.55] text-[#4A5550]">
                    Setelah pekerjaan tuntas di lokasi, unggah foto hasil
                    perbaikan (maks 2MB) beserta catatan penyelesaian.
                  </p>
                  <Button
                    type="button"
                    variant="default"
                    className="min-h-11 w-full text-sm"
                    onClick={() => setResolveDialogOpen(true)}
                  >
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    <span>Selesaikan &amp; Unggah Bukti</span>
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Verify & Triage Dialog */}
      <VerifyTriageDialog
        open={verifyDialogOpen}
        onOpenChange={setVerifyDialogOpen}
        reportId={reportId}
        ticketNumber={ticketNumber}
        initialPriority={currentPriority}
        onSuccess={handleMutationSuccess}
      />

      {/* Reject Dialog */}
      <RejectReportDialog
        open={rejectDialogOpen}
        onOpenChange={setRejectDialogOpen}
        reportId={reportId}
        ticketNumber={ticketNumber}
        onSuccess={handleMutationSuccess}
      />

      {/* Resolve Dialog */}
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
