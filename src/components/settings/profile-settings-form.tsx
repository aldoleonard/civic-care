"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Save,
  User as UserIcon,
} from "lucide-react";
import {
  changeOwnPasswordAction,
  updateOwnProfileAction,
} from "@/actions/profile-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";

export interface ProfileSettingsFormProps {
  initialProfile: {
    name: string;
    email: string;
    phone: string;
    roleLabel: string;
  };
}

export function ProfileSettingsForm({
  initialProfile,
}: ProfileSettingsFormProps) {
  const router = useRouter();
  const [name, setName] = React.useState(initialProfile.name);
  const [phone, setPhone] = React.useState(initialProfile.phone);
  const [profileFeedback, setProfileFeedback] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [profilePending, startProfileTransition] = React.useTransition();

  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [showPasswords, setShowPasswords] = React.useState(false);
  const [passwordFeedback, setPasswordFeedback] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [passwordPending, startPasswordTransition] = React.useTransition();

  const handleProfileSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setProfileFeedback(null);
    startProfileTransition(async () => {
      const res = await updateOwnProfileAction({ name, phone });
      if (!res.success) {
        setProfileFeedback({
          type: "error",
          text: res.error ?? "Gagal memperbarui profil.",
        });
        return;
      }
      setProfileFeedback({
        type: "success",
        text: res.message ?? "Profil berhasil diperbarui.",
      });
      router.refresh();
    });
  };

  const handlePasswordSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPasswordFeedback(null);
    startPasswordTransition(async () => {
      const res = await changeOwnPasswordAction({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      if (!res.success) {
        setPasswordFeedback({
          type: "error",
          text: res.error ?? "Gagal memperbarui kata sandi.",
        });
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordFeedback({
        type: "success",
        text: res.message ?? "Kata sandi berhasil diperbarui.",
      });
    });
  };

  return (
    <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
      {/* Left 7 Cols: Profile Identity */}
      <form
        onSubmit={handleProfileSubmit}
        className="squircle-lg flex h-full flex-col gap-6 border border-[#DCE4DF] bg-white p-6 sm:p-7 lg:col-span-7"
        noValidate
      >
        <div className="border-b border-[#EEF2EF] pb-5">
          <h2 className="flex items-center gap-2.5 font-display text-xl font-bold text-[#18201D]">
            <UserIcon className="h-5 w-5 text-[#1B614B]" aria-hidden="true" />
            <span>Informasi Profil</span>
          </h2>
          <p className="mt-1 text-sm text-[#4A5550]">
            Perbarui nama tampilan dan nomor kontak untuk koordinasi layanan.
          </p>
        </div>

        {profileFeedback && (
          <Alert
            variant={
              profileFeedback.type === "success" ? "success" : "destructive"
            }
          >
            {profileFeedback.type === "success" ? (
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
            )}
            <AlertDescription>{profileFeedback.text}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-5">
          <div className="space-y-2">
            <Label
              htmlFor="profileEmail"
              className="text-sm font-semibold text-[#18201D]"
            >
              Alamat Email
            </Label>
            <Input
              id="profileEmail"
              value={initialProfile.email}
              disabled
              className="bg-[#FAFBF9] text-[#4A5550]"
            />
            <p className="text-xs text-[#6B7671]">
              Peran akun: <strong className="text-[#18201D]">{initialProfile.roleLabel}</strong> · Email utama tidak dapat diubah sendiri.
            </p>
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="profileName"
              className="text-sm font-semibold text-[#18201D]"
            >
              Nama Lengkap <span className="text-[#DC2626]">*</span>
            </Label>
            <Input
              id="profileName"
              disabled={profilePending}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama lengkap Anda"
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="profilePhone"
              className="text-sm font-semibold text-[#18201D]"
            >
              Nomor HP / WhatsApp{" "}
              <span className="font-normal text-[#6B7671]">(Opsional)</span>
            </Label>
            <Input
              id="profilePhone"
              type="tel"
              inputMode="tel"
              disabled={profilePending}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Contoh: 081234567890"
            />
          </div>
        </div>

        <div className="mt-auto flex justify-end border-t border-[#EEF2EF] pt-5">
          <Button
            type="submit"
            variant="default"
            disabled={profilePending}
            className="h-11 w-full px-6 text-sm sm:w-auto"
          >
            {profilePending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Menyimpan...</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>Simpan Profil</span>
              </>
            )}
          </Button>
        </div>
      </form>

      {/* Right 5 Cols: Password Rotation */}
      <form
        onSubmit={handlePasswordSubmit}
        className="squircle-lg flex h-full flex-col gap-6 border border-[#DCE4DF] bg-white p-6 sm:p-7 lg:col-span-5"
        noValidate
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#EEF2EF] pb-5">
          <div>
            <h2 className="flex items-center gap-2.5 font-display text-xl font-bold text-[#18201D]">
              <Lock className="h-5 w-5 text-[#1B614B]" aria-hidden="true" />
              <span>Ubah Kata Sandi</span>
            </h2>
            <p className="mt-1 text-sm text-[#4A5550]">
              Gunakan kombinasi minimal 8 karakter huruf dan angka.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowPasswords((prev) => !prev)}
            aria-label={
              showPasswords ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
            }
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#4A5550] transition-colors hover:bg-[#F4F7F5] hover:text-[#18201D]"
          >
            {showPasswords ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {passwordFeedback && (
          <Alert
            variant={
              passwordFeedback.type === "success" ? "success" : "destructive"
            }
          >
            {passwordFeedback.type === "success" ? (
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
            )}
            <AlertDescription>{passwordFeedback.text}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-4">
          <div className="space-y-2">
            <Label
              htmlFor="currentPassword"
              className="text-sm font-semibold text-[#18201D]"
            >
              Kata Sandi Saat Ini <span className="text-[#DC2626]">*</span>
            </Label>
            <Input
              id="currentPassword"
              type={showPasswords ? "text" : "password"}
              autoComplete="current-password"
              disabled={passwordPending}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Masukkan kata sandi saat ini"
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="newPassword"
              className="text-sm font-semibold text-[#18201D]"
            >
              Kata Sandi Baru <span className="text-[#DC2626]">*</span>
            </Label>
            <Input
              id="newPassword"
              type={showPasswords ? "text" : "password"}
              autoComplete="new-password"
              disabled={passwordPending}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimal 8 karakter, huruf & angka"
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="confirmPassword"
              className="text-sm font-semibold text-[#18201D]"
            >
              Konfirmasi Kata Sandi Baru{" "}
              <span className="text-[#DC2626]">*</span>
            </Label>
            <Input
              id="confirmPassword"
              type={showPasswords ? "text" : "password"}
              autoComplete="new-password"
              disabled={passwordPending}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulangi kata sandi baru"
            />
          </div>
        </div>

        <div className="mt-auto flex justify-end border-t border-[#EEF2EF] pt-5">
          <Button
            type="submit"
            variant="default"
            disabled={passwordPending}
            className="h-11 w-full px-6 text-sm"
          >
            {passwordPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Memperbarui...</span>
              </>
            ) : (
              <span>Perbarui Kata Sandi</span>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
