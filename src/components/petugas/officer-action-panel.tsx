"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { PriorityLevel, ReportStatus } from "@prisma/client";
import {
  CheckCircle2,
  XCircle,
  Activity,
  Upload,
  Lock,
  Loader2,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";
import { getAllowedNextStatuses, isTerminalStatus } from "@/lib/ticket-fsm";
import { startProgressReportAction } from "@/actions/officer-actions";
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
        result.message ?? "Status proyek diperbarui menjadi Sedang Ditangani."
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
        <CardHeader className="border-b border-zinc-200/80 bg-zinc-50/70 pb-3.5">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-sm font-semibold text-zinc-950">
              Panel Aksi Petugas
            </CardTitle>
            <span className="font-mono text-[11px] font-medium text-zinc-500">
              FSM Terkunci
            </span>
          </div>
          <CardDescription>
            Hanya transisi status sah sesuai State Machine proyek yang
            ditampilkan dan diizinkan oleh server.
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
              <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                Proyek ini telah ditutup secara permanen ({currentStatus}) dan
                tidak dapat dimodifikasi lagi. Seluruh histori terekam di Audit
                Log.
              </p>
            </div>
          ) : (
            <>
              {/* SUBMITTED: Verify (with Priority & SLA) or Reject */}
              {allowedNext.includes("VERIFIED") && (
                <div className="space-y-2.5">
                  <p className="text-xs leading-relaxed text-zinc-600">
                    Tinjau foto bukti dan titik lokasi Kabupaten Cirebon. Jika
                    valid, verifikasi proyek dengan menetapkan prioritas dan
                    tenggat SLA.
                  </p>
                  <Button
                    type="button"
                    variant="primary"
                    className="min-h-11 w-full"
                    onClick={() => setVerifyDialogOpen(true)}
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>Verifikasi &amp; Tetapkan Prioritas</span>
                  </Button>
                </div>
              )}

              {allowedNext.includes("REJECTED") && (
                <Button
                  type="button"
                  variant="destructiveOutline"
                  className="min-h-11 w-full"
                  onClick={() => setRejectDialogOpen(true)}
                >
                  <XCircle className="h-4 w-4" />
                  <span>Tolak Laporan</span>
                </Button>
              )}

              {/* VERIFIED: Start Field Progress */}
              {allowedNext.includes("IN_PROGRESS") && (
                <div className="space-y-3">
                  <p className="text-xs leading-relaxed text-zinc-600">
                    Proyek telah terverifikasi. Ubah status menjadi Sedang
                    Ditangani saat regu lapangan mulai bergerak ke lokasi.
                  </p>
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="progressNote"
                      className="text-xs font-medium text-zinc-700"
                    >
                      Catatan Mobilisasi Lapangan (Opsional)
                    </Label>
                    <Textarea
                      id="progressNote"
                      rows={3}
                      disabled={isProgressPending}
                      value={progressNote}
                      onChange={(e) => setProgressNote(e.target.value)}
                      placeholder="Contoh: Tim surveilans & fogging menuju lokasi Kelurahan Kenanga."
                    />
                  </div>
                  <Button
                    type="button"
                    variant="default"
                    className="min-h-11 w-full"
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
                        <Activity className="h-4 w-4" />
                        <span>Mulai Penanganan Lapangan</span>
                      </>
                    )}
                  </Button>
                </div>
              )}

              {/* IN_PROGRESS: Resolve with Mandatory Proof Photo */}
              {allowedNext.includes("RESOLVED") && (
                <div className="space-y-3">
                  <p className="text-xs leading-relaxed text-zinc-600">
                    Setelah penanganan di lapangan selesai, unggah foto bukti
                    penyelesaian (maks 2MB) dan catatan evaluasi untuk menutup
                    proyek.
                  </p>
                  <Button
                    type="button"
                    variant="emerald"
                    className="min-h-11 w-full"
                    onClick={() => setResolveDialogOpen(true)}
                  >
                    <Upload className="h-4 w-4" />
                    <span>Selesaikan Work Order &amp; Unggah Bukti</span>
                  </Button>
                </div>
              )}
            </>
          )}

          {/* Allowed Transitions Telemetry */}
          <div className="border-t border-zinc-200/80 pt-3">
            <p className="text-[11px] font-medium text-zinc-500">
              Transisi Sah Berikutnya:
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

      {/* Verify & Triage Dialog (Priority + SLA) */}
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
