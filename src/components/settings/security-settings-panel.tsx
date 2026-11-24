"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  History,
  KeyRound,
  Loader2,
  ShieldCheck,
  ShieldOff,
} from "lucide-react";
import {
  beginTotpSetupAction,
  confirmTotpEnableAction,
  disableTotpAction,
} from "@/actions/security-actions";
import { formatDateTimeWIB } from "@/lib/status-meta";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";

export interface LoginActivityRow {
  id: string;
  success: boolean;
  reason: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
}

export interface SecuritySettingsPanelProps {
  totpEnabled: boolean;
  activities: LoginActivityRow[];
}

export function SecuritySettingsPanel({
  totpEnabled: initialTotpEnabled,
  activities,
}: SecuritySettingsPanelProps) {
  const router = useRouter();
  const [totpEnabled, setTotpEnabled] = React.useState(initialTotpEnabled);
  const [pendingSecret, setPendingSecret] = React.useState<string | null>(null);
  const [verifyCode, setVerifyCode] = React.useState("");
  const [disablePassword, setDisablePassword] = React.useState("");
  const [copiedSecret, setCopiedSecret] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = React.useTransition();

  const handleBeginSetup = () => {
    setFeedback(null);
    startTransition(async () => {
      const res = await beginTotpSetupAction();
      if (!res.success || !res.secret) {
        setFeedback({
          type: "error",
          text: res.error ?? "Gagal memulai penyiapan 2FA.",
        });
        return;
      }
      setPendingSecret(res.secret);
      setVerifyCode("");
    });
  };

  const handleConfirmEnable = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await confirmTotpEnableAction(verifyCode);
      if (!res.success) {
        setFeedback({
          type: "error",
          text: res.error ?? "Kode 2FA tidak valid.",
        });
        return;
      }
      setTotpEnabled(true);
      setPendingSecret(null);
      setVerifyCode("");
      setFeedback({
        type: "success",
        text: res.message ?? "2FA berhasil diaktifkan.",
      });
      router.refresh();
    });
  };

  const handleDisable = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await disableTotpAction(disablePassword);
      if (!res.success) {
        setFeedback({
          type: "error",
          text: res.error ?? "Gagal menonaktifkan 2FA.",
        });
        return;
      }
      setTotpEnabled(false);
      setDisablePassword("");
      setFeedback({
        type: "success",
        text: res.message ?? "2FA berhasil dinonaktifkan.",
      });
      router.refresh();
    });
  };

  const handleCopySecret = async () => {
    if (!pendingSecret) return;
    try {
      await navigator.clipboard.writeText(pendingSecret);
      setCopiedSecret(true);
      window.setTimeout(() => setCopiedSecret(false), 1600);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
      {/* Left 6 Cols: 2FA TOTP Management */}
      <div className="squircle-lg flex h-full flex-col gap-6 border border-[#DCE4DF] bg-white p-6 sm:p-7 lg:col-span-6">
        <div className="flex items-start justify-between gap-4 border-b border-[#EEF2EF] pb-5">
          <div>
            <h2 className="flex items-center gap-2.5 font-display text-xl font-bold text-[#18201D]">
              <ShieldCheck
                className="h-5 w-5 text-[#1B614B]"
                aria-hidden="true"
              />
              <span>Autentikasi Dua Faktor (2FA)</span>
            </h2>
            <p className="mt-1 max-w-none text-sm text-[#4A5550]">
              Tambahkan lapisan verifikasi 6 digit berbasis aplikasi
              authenticator (Google Authenticator, Authy, atau 1Password).
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[#18201D]">
            <svg
              width="8"
              height="8"
              viewBox="0 0 8 8"
              aria-hidden="true"
              className="h-2 w-2 shrink-0"
            >
              <circle
                cx="4"
                cy="4"
                r="4"
                fill={totpEnabled ? "#1B614B" : "#9AA8A1"}
              />
            </svg>
            <span>{totpEnabled ? "Aktif" : "Nonaktif"}</span>
          </span>
        </div>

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

        {totpEnabled ? (
          <form
            onSubmit={handleDisable}
            className="flex flex-1 flex-col gap-5"
            noValidate
          >
            <div className="border-l-2 border-[#1B614B] bg-[#F4F7F5] px-4 py-3 text-sm text-[#14362B]">
              <p className="max-w-none font-semibold">
                Perlindungan 2FA TOTP sedang aktif
              </p>
              <p className="mt-0.5 max-w-none text-sm text-[#4A5550]">
                Setiap login kredensial akan meminta kode 6 digit dari aplikasi
                authenticator Anda.
              </p>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="disableTotpPassword"
                className="text-sm font-semibold text-[#18201D]"
              >
                Kata Sandi Saat Ini <span className="text-[#DC2626]">*</span>
              </Label>
              <Input
                id="disableTotpPassword"
                type="password"
                autoComplete="current-password"
                disabled={isPending}
                value={disablePassword}
                onChange={(e) => setDisablePassword(e.target.value)}
                placeholder="Konfirmasi kata sandi untuk menonaktifkan 2FA"
              />
            </div>

            <div className="mt-auto flex justify-end border-t border-[#EEF2EF] pt-5">
              <Button
                type="submit"
                variant="outline"
                disabled={isPending}
                className="h-11 w-full border-[#FCA5A5] text-sm font-semibold text-[#B91C1C] hover:bg-[#FEF2F2] hover:text-[#991B1B] sm:w-auto"
              >
                {isPending ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Memproses...</span>
                  </>
                ) : (
                  <>
                    <ShieldOff className="h-4 w-4" aria-hidden="true" />
                    <span>Nonaktifkan 2FA</span>
                  </>
                )}
              </Button>
            </div>
          </form>
        ) : pendingSecret ? (
          <form
            onSubmit={handleConfirmEnable}
            className="flex flex-1 flex-col gap-5"
            noValidate
          >
            <div className="space-y-2">
              <p className="max-w-none text-sm font-semibold text-[#18201D]">
                1. Tambahkan kunci rahasia berikut ke aplikasi authenticator
              </p>
              <div className="squircle-sm flex items-center justify-between gap-3 border border-[#DCE4DF] bg-[#FAFBF9] px-4 py-3">
                <code className="break-all font-mono text-sm font-semibold tracking-wider text-[#14362B]">
                  {pendingSecret}
                </code>
                <button
                  type="button"
                  onClick={handleCopySecret}
                  title={copiedSecret ? "Disalin" : "Salin kunci 2FA"}
                  aria-label="Salin kunci rahasia 2FA"
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#6B7671] transition-colors hover:bg-[#E7EFEA] hover:text-[#1B614B]"
                >
                  {copiedSecret ? (
                    <Check
                      className="h-3.5 w-3.5 text-[#1B614B]"
                      aria-hidden="true"
                    />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>
              <p className="max-w-none text-xs text-[#6B7671]">
                Jenis kunci: Berbasis waktu (TOTP, 30 detik, SHA-1, 6 digit).
              </p>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="totpVerifyCode"
                className="text-sm font-semibold text-[#18201D]"
              >
                2. Masukkan Kode 6 Digit Verifikasi{" "}
                <span className="text-[#DC2626]">*</span>
              </Label>
              <Input
                id="totpVerifyCode"
                inputMode="numeric"
                maxLength={6}
                disabled={isPending}
                value={verifyCode}
                onChange={(e) =>
                  setVerifyCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="Contoh: 123456"
                className="font-mono tracking-[0.2em]"
              />
            </div>

            <div className="mt-auto flex flex-col-reverse gap-3 border-t border-[#EEF2EF] pt-5 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => setPendingSecret(null)}
                className="h-11 border-[#DCE4DF] text-sm"
              >
                Batal
              </Button>
              <Button
                type="submit"
                variant="default"
                disabled={isPending || verifyCode.length !== 6}
                className="h-11 px-6 text-sm"
              >
                {isPending ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Memverifikasi...</span>
                  </>
                ) : (
                  <span>Aktifkan 2FA</span>
                )}
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex flex-1 flex-col gap-5">
            <div className="border-l-2 border-[#C48329] bg-[#FDF9F2] px-4 py-3 text-sm text-[#6E450F]">
              <p className="max-w-none font-semibold">
                Direkomendasikan untuk akun Admin dan Petugas
              </p>
              <p className="mt-0.5 max-w-none text-sm text-[#7D5521]">
                Aktivasi 2FA bersifat opsional. Akun tetap dapat masuk dengan
                kata sandi sampai Anda mengaktifkan TOTP di sini.
              </p>
            </div>

            <div className="mt-auto flex justify-end border-t border-[#EEF2EF] pt-5">
              <Button
                type="button"
                variant="default"
                disabled={isPending}
                onClick={handleBeginSetup}
                className="h-11 w-full px-6 text-sm sm:w-auto"
              >
                {isPending ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Menyiapkan...</span>
                  </>
                ) : (
                  <>
                    <KeyRound className="h-4 w-4" aria-hidden="true" />
                    <span>Siapkan 2FA Authenticator</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Right 6 Cols: Recent Login Activity */}
      <div className="squircle-lg flex h-full flex-col gap-5 border border-[#DCE4DF] bg-white p-6 sm:p-7 lg:col-span-6">
        <div className="border-b border-[#EEF2EF] pb-5">
          <h2 className="flex items-center gap-2.5 font-display text-xl font-bold text-[#18201D]">
            <History className="h-5 w-5 text-[#1B614B]" aria-hidden="true" />
            <span>Riwayat Aktivitas Login</span>
          </h2>
          <p className="mt-1 max-w-none text-sm text-[#4A5550]">
            8 percobaan masuk terakhir pada akun Anda untuk memantau akses tidak
            dikenal.
          </p>
        </div>

        {activities.length === 0 ? (
          <div className="squircle-md flex flex-1 items-center justify-center border border-dashed border-[#DCE4DF] bg-[#FAFBF9] p-8 text-center text-sm text-[#6B7671]">
            Belum ada catatan aktivitas login terbaru pada akun ini.
          </div>
        ) : (
          <ul className="divide-y divide-[#EEF2EF]">
            {activities.map((item) => (
              <li
                key={item.id}
                className="flex w-full max-w-none items-start justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#18201D]">
                    <svg
                      width="8"
                      height="8"
                      viewBox="0 0 8 8"
                      aria-hidden="true"
                      className="h-2 w-2 shrink-0"
                    >
                      <circle
                        cx="4"
                        cy="4"
                        r="4"
                        fill={item.success ? "#1B614B" : "#DC2626"}
                      />
                    </svg>
                    <span className="truncate">
                      {item.reason ??
                        (item.success ? "Login berhasil" : "Login gagal")}
                    </span>
                  </div>
                  <p className="mt-0.5 max-w-none truncate text-xs text-[#6B7671]">
                    {item.ipAddress ? `IP ${item.ipAddress}` : "Sesi lokal"}
                    {item.userAgent ? ` · ${item.userAgent.slice(0, 48)}` : ""}
                  </p>
                </div>
                <span className="shrink-0 text-xs tabular-nums text-[#6B7671]">
                  {formatDateTimeWIB(new Date(item.createdAt))}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
