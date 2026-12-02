"use client";

import * as React from "react";
import Script from "next/script";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  HardHat,
  Loader2,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
  User,
  UserCheck,
} from "lucide-react";
import {
  loginSchema,
  registerSchema,
  type LoginInput,
  type RegisterInput,
} from "@/lib/validations/auth";
import {
  getSecurityChallengeAction,
  loginWithCredentials,
  loginWithDemoRole,
  loginWithGoogleAction,
  registerCitizenAccount,
  requestPasswordResetAction,
} from "@/actions/auth-actions";
import type { SignedHumanChallenge } from "@/lib/security/auth-guard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

declare global {
  interface Window {
    grecaptcha?: {
      ready: (cb: () => void) => void;
      render: (
        container: HTMLElement,
        params: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback": () => void;
        }
      ) => number;
      reset: (widgetId?: number) => void;
    };
  }
}

type AuthMode = "login" | "register";
type DemoRoleKey = "WARGA" | "PETUGAS" | "ADMIN";

interface LoginFormProps {
  initialChallenge: SignedHumanChallenge;
  googleEnabled?: boolean;
  recaptchaSiteKey?: string;
}

const DEMO_ROLES: Array<{
  role: DemoRoleKey;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    role: "WARGA",
    label: "Warga",
    subtitle: "Pelapor Publik",
    icon: UserCheck,
  },
  {
    role: "PETUGAS",
    label: "Petugas",
    subtitle: "Tim Lapangan",
    icon: HardHat,
  },
  {
    role: "ADMIN",
    label: "Admin",
    subtitle: "Pusat Pantauan",
    icon: ShieldCheck,
  },
];

function evaluatePasswordStrength(password: string) {
  const checks = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
  };
  const score = Object.values(checks).filter(Boolean).length;
  return { checks, score };
}

export function LoginForm({
  initialChallenge,
  googleEnabled = false,
  recaptchaSiteKey = "",
}: LoginFormProps) {
  const [mode, setMode] = React.useState<AuthMode>("login");
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [challenge, setChallenge] =
    React.useState<SignedHumanChallenge>(initialChallenge);
  const [challengeAnswer, setChallengeAnswer] = React.useState("");
  const [recaptchaToken, setRecaptchaToken] = React.useState("");
  const [recaptchaLoaded, setRecaptchaLoaded] = React.useState(false);
  const recaptchaContainerRef = React.useRef<HTMLDivElement>(null);
  const recaptchaWidgetIdRef = React.useRef<number | null>(null);

  const [rememberMe, setRememberMe] = React.useState(true);
  const [honeypot, setHoneypot] = React.useState("");
  const [refreshingChallenge, setRefreshingChallenge] = React.useState(false);

  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  const [capsLockOn, setCapsLockOn] = React.useState(false);
  const [totpRequired, setTotpRequired] = React.useState(false);
  const [totpCode, setTotpCode] = React.useState("");

  const [forgotOpen, setForgotOpen] = React.useState(false);
  const [forgotEmail, setForgotEmail] = React.useState("");
  const [forgotPending, setForgotPending] = React.useState(false);
  const [forgotResult, setForgotResult] = React.useState<{
    success: boolean;
    message: string;
  } | null>(null);

  const [isPending, startTransition] = React.useTransition();
  const [googlePending, setGooglePending] = React.useState(false);
  const [activeDemoRole, setActiveDemoRole] =
    React.useState<DemoRoleKey | null>(null);

  const useGoogleRecaptcha = Boolean(recaptchaSiteKey);

  const loginForm = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const registerForm = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  // Reliably render official Google reCAPTCHA v2 widget on initial load, tab switch, and revisit
  React.useEffect(() => {
    if (!useGoogleRecaptcha) return;

    let cancelled = false;
    let pollTimer: ReturnType<typeof setInterval> | null = null;

    const mountWidget = () => {
      if (cancelled) return;
      const container = recaptchaContainerRef.current;
      const grecaptcha = window.grecaptcha;
      if (!container || !grecaptcha?.ready) return;

      grecaptcha.ready(() => {
        if (cancelled || !recaptchaContainerRef.current) return;
        recaptchaContainerRef.current.innerHTML = "";
        try {
          recaptchaWidgetIdRef.current = grecaptcha.render(
            recaptchaContainerRef.current,
            {
              sitekey: recaptchaSiteKey,
              callback: (token: string) => setRecaptchaToken(token),
              "expired-callback": () => setRecaptchaToken(""),
            }
          );
        } catch {
          // Ignore duplicate render if widget already mounted
        }
      });
    };

    if (window.grecaptcha?.ready) {
      mountWidget();
    } else {
      let attempts = 0;
      pollTimer = setInterval(() => {
        attempts += 1;
        if (window.grecaptcha?.ready) {
          if (pollTimer) clearInterval(pollTimer);
          mountWidget();
        } else if (attempts >= 40) {
          if (pollTimer) clearInterval(pollTimer);
        }
      }, 150);
    }

    return () => {
      cancelled = true;
      if (pollTimer) clearInterval(pollTimer);
    };
  }, [useGoogleRecaptcha, recaptchaLoaded, recaptchaSiteKey, mode]);

  const resetRecaptchaWidget = () => {
    if (
      useGoogleRecaptcha &&
      window.grecaptcha &&
      recaptchaWidgetIdRef.current !== null
    ) {
      window.grecaptcha.reset(recaptchaWidgetIdRef.current);
      setRecaptchaToken("");
    }
  };

  const watchedRegPassword = registerForm.watch("password") ?? "";
  const strength = evaluatePasswordStrength(watchedRegPassword);
  const isAnyPending = isPending || googlePending || activeDemoRole !== null;

  const handleGoogleLogin = async () => {
    setServerError(null);
    setGooglePending(true);
    try {
      const result = await loginWithGoogleAction();
      if (result && !result.success && result.error) {
        setServerError(result.error);
        setGooglePending(false);
      }
    } catch {
      setGooglePending(false);
    }
  };

  const handleRefreshChallenge = async () => {
    setRefreshingChallenge(true);
    try {
      const next = await getSecurityChallengeAction();
      setChallenge(next);
      setChallengeAnswer("");
    } finally {
      setRefreshingChallenge(false);
    }
  };

  const handleModeSwitch = (nextMode: AuthMode) => {
    setMode(nextMode);
    setServerError(null);
    setChallengeAnswer("");
    setRecaptchaToken("");
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const handleKeyModifiers = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (typeof e.getModifierState === "function") {
      setCapsLockOn(e.getModifierState("CapsLock"));
    }
  };

  const onSubmitLogin = (values: LoginInput) => {
    setServerError(null);
    startTransition(async () => {
      const result = await loginWithCredentials({
        ...values,
        totpCode: totpRequired ? totpCode : undefined,
        challengeToken: challenge.token,
        challengeAnswer,
        recaptchaToken,
        rememberMe,
        honeypot,
      });

      if (result.success && result.redirectTo) {
        window.location.assign(result.redirectTo);
        return;
      }

      if (result.requiresTotp) {
        setTotpRequired(true);
      }

      resetRecaptchaWidget();
      if (result.nextChallenge) {
        setChallenge(result.nextChallenge);
        setChallengeAnswer("");
      }
      if (!result.success && result.error) {
        setServerError(result.error);
      }
    });
  };

  const onSubmitRegister = (values: RegisterInput) => {
    setServerError(null);
    startTransition(async () => {
      const result = await registerCitizenAccount({
        ...values,
        challengeToken: challenge.token,
        challengeAnswer,
        recaptchaToken,
        honeypot,
      });

      if (result.success && result.redirectTo) {
        window.location.assign(result.redirectTo);
        return;
      }

      resetRecaptchaWidget();
      if (result.nextChallenge) {
        setChallenge(result.nextChallenge);
        setChallengeAnswer("");
      }
      if (!result.success && result.error) {
        setServerError(result.error);
      }
    });
  };

  const handleForgotSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = forgotEmail.trim();
    if (!trimmed) {
      setForgotResult({
        success: false,
        message: "Alamat email wajib diisi",
      });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setForgotResult({
        success: false,
        message: "Format email tidak valid",
      });
      return;
    }

    setForgotPending(true);
    try {
      const res = await requestPasswordResetAction(trimmed);
      setForgotResult(res);
    } finally {
      setForgotPending(false);
    }
  };

  const handleDemoLogin = async (role: DemoRoleKey) => {
    setServerError(null);
    setActiveDemoRole(role);
    try {
      const result = await loginWithDemoRole(role);
      if (result.success && result.redirectTo) {
        window.location.assign(result.redirectTo);
        return;
      }
      if (!result.success && result.error) {
        setServerError(result.error);
        setActiveDemoRole(null);
      }
    } catch {
      setServerError(
        "Gagal memproses sesi demo. Pastikan server aktif dan muat ulang halaman."
      );
      setActiveDemoRole(null);
    }
  };

  const renderVerificationBlock = (inputId: string) => {
    if (useGoogleRecaptcha) {
      return (
        <div className="max-w-full overflow-x-auto">
          <div ref={recaptchaContainerRef} className="min-h-[78px]" />
        </div>
      );
    }

    return (
      <div className="squircle-md border border-[#DCE4DF] bg-[#F8FAF8] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Label
            htmlFor={inputId}
            className="flex items-center gap-2 text-sm font-semibold text-[#14362B]"
          >
            <ShieldCheck
              className="h-4 w-4 text-[#1B614B]"
              aria-hidden="true"
            />
            <span>Verifikasi Keamanan</span>
          </Label>
          <button
            type="button"
            onClick={handleRefreshChallenge}
            disabled={refreshingChallenge || isAnyPending}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold text-[#1B614B] transition-colors hover:bg-[#E7EFEA]"
          >
            <RefreshCw
              className={cn(
                "h-3.5 w-3.5",
                refreshingChallenge && "animate-spin"
              )}
              aria-hidden="true"
            />
            <span>Ganti Soal</span>
          </button>
        </div>

        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="squircle-sm flex min-h-11 items-center justify-center border border-[#DCE4DF] bg-white px-4 font-mono text-base font-bold tracking-wider text-[#0E261E] sm:min-w-[140px]">
            {challenge.question} = ?
          </div>
          <Input
            id={inputId}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="Ketik hasil angka"
            value={challengeAnswer}
            onChange={(e) => setChallengeAnswer(e.target.value)}
            disabled={isAnyPending}
            className="squircle-md h-11 flex-1 border-[#DCE4DF] bg-white text-base text-[#18201D] focus-visible:border-[#1B614B] focus-visible:ring-[#1B614B]"
          />
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {useGoogleRecaptcha && (
        <Script
          src="https://www.google.com/recaptcha/api.js?render=explicit"
          strategy="afterInteractive"
          onLoad={() => setRecaptchaLoaded(true)}
        />
      )}

      {/* Header + Pill-Rounded Apple Segmented Control (1:1 Consistent with Dashboard) */}
      <div className="space-y-5">
        <div
          role="tablist"
          aria-label="Mode autentikasi"
          className="grid grid-cols-2 gap-1 rounded-full border border-[#DCE4DF] bg-[#F4F7F5] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "login"}
            onClick={() => handleModeSwitch("login")}
            className={cn(
              "inline-flex h-10 items-center justify-center rounded-full px-4 text-sm leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]",
              mode === "login"
                ? "bg-white font-semibold text-[#14362B] shadow-[0_1px_3px_rgba(14,38,30,0.10)]"
                : "font-medium text-[#4A5550] hover:text-[#18201D]"
            )}
          >
            Masuk
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "register"}
            onClick={() => handleModeSwitch("register")}
            className={cn(
              "inline-flex h-10 items-center justify-center rounded-full px-4 text-sm leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]",
              mode === "register"
                ? "bg-white font-semibold text-[#14362B] shadow-[0_1px_3px_rgba(14,38,30,0.10)]"
                : "font-medium text-[#4A5550] hover:text-[#18201D]"
            )}
          >
            Daftar Warga
          </button>
        </div>

        <div className="space-y-1.5">
          <h2 className="font-display text-2xl font-bold tracking-[-0.015em] text-[#18201D] sm:text-3xl">
            {mode === "login" ? "Masuk ke Civic Care" : "Buat Akun Warga"}
          </h2>
          <p className="text-sm leading-[1.6] text-[#4A5550] sm:text-base sm:leading-[1.6]">
            {mode === "login"
              ? "Gunakan alamat email dan kata sandi resmi Anda untuk melanjutkan."
              : "Daftar gratis untuk mengirim laporan infrastruktur dan memantau status tiket."}
          </p>
        </div>
      </div>

      {/* Error Banner */}
      {serverError && (
        <div
          role="alert"
          className="squircle-md flex items-start gap-3 border border-[#E7C2C0] bg-[#FDF4F4] px-4 py-3.5 text-sm text-[#8B2622]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="max-w-none font-medium leading-[1.5]">{serverError}</p>
        </div>
      )}

      {/* Credential Form (Login or Register) */}
      {mode === "login" ? (
        <form
          onSubmit={loginForm.handleSubmit(onSubmitLogin)}
          className="space-y-4"
          noValidate
        >
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="civic-website-hp">Website</label>
            <input
              id="civic-website-hp"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="login-email"
              className="text-sm font-semibold text-[#18201D]"
            >
              Alamat Email
            </Label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A5550]"
                aria-hidden="true"
              />
              <Input
                id="login-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect="off"
                placeholder="nama@email.com"
                disabled={isAnyPending}
                className="squircle-md h-12 border-[#DCE4DF] bg-white pl-10 text-base text-[#18201D] focus-visible:border-[#1B614B] focus-visible:ring-[#1B614B]"
                {...loginForm.register("email")}
              />
            </div>
            {loginForm.formState.errors.email && (
              <p className="text-sm font-medium text-[#8B2622]">
                {loginForm.formState.errors.email.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label
                htmlFor="login-password"
                className="text-sm font-semibold text-[#18201D]"
              >
                Kata Sandi
              </Label>
              {capsLockOn && (
                <span className="text-xs font-semibold text-[#9E581D]">
                  Caps Lock aktif
                </span>
              )}
            </div>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A5550]"
                aria-hidden="true"
              />
              <Input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Masukkan kata sandi"
                disabled={isAnyPending}
                onKeyUp={handleKeyModifiers}
                className="squircle-md h-12 border-[#DCE4DF] bg-white pl-10 pr-12 text-base text-[#18201D] focus-visible:border-[#1B614B] focus-visible:ring-[#1B614B]"
                {...loginForm.register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"
                }
                className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[#4A5550] transition-colors hover:bg-[#F4F7F5] hover:text-[#18201D]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {loginForm.formState.errors.password && (
              <p className="text-sm font-medium text-[#8B2622]">
                {loginForm.formState.errors.password.message}
              </p>
            )}
          </div>

          {totpRequired && (
            <div className="space-y-2">
              <Label
                htmlFor="login-totp"
                className="text-sm font-semibold text-[#18201D]"
              >
                Kode 2FA Authenticator
              </Label>
              <div className="relative">
                <ShieldCheck
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1B614B]"
                  aria-hidden="true"
                />
                <Input
                  id="login-totp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="6 digit kode authenticator"
                  disabled={isAnyPending}
                  value={totpCode}
                  onChange={(e) =>
                    setTotpCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  className="squircle-md h-12 border-[#1B614B] bg-white pl-10 font-mono text-base tracking-[0.2em] text-[#18201D] focus-visible:border-[#1B614B] focus-visible:ring-[#1B614B]"
                />
              </div>
            </div>
          )}

          {/* Remember Me & Forgot Password Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label
              htmlFor="remember-me"
              className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[#4A5550] select-none"
            >
              <input
                id="remember-me"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-[#CBD5CE] accent-[#1B614B]"
              />
              <span>Ingat saya</span>
            </label>

            <button
              type="button"
              onClick={() => {
                setForgotEmail(loginForm.getValues("email") ?? "");
                setForgotResult(null);
                setForgotOpen(true);
              }}
              className="civic-link-underline-tight text-sm font-semibold text-[#1B614B] transition-colors hover:text-[#144B3A]"
            >
              Lupa kata sandi?
            </button>
          </div>

          {renderVerificationBlock("security-challenge-login")}

          <Button
            type="submit"
            variant="default"
            size="lg"
            disabled={isAnyPending}
            className="min-h-12 w-full text-base"
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Memverifikasi Kredensial...</span>
              </>
            ) : (
              <span>Masuk ke Portal</span>
            )}
          </Button>
        </form>
      ) : (
        <form
          onSubmit={registerForm.handleSubmit(onSubmitRegister)}
          className="space-y-4"
          noValidate
        >
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="civic-reg-hp">Website</label>
            <input
              id="civic-reg-hp"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="reg-name"
              className="text-sm font-semibold text-[#18201D]"
            >
              Nama Lengkap
            </Label>
            <div className="relative">
              <User
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A5550]"
                aria-hidden="true"
              />
              <Input
                id="reg-name"
                type="text"
                autoComplete="name"
                placeholder="Contoh: Budi Santoso"
                disabled={isAnyPending}
                className="squircle-md h-12 border-[#DCE4DF] bg-white pl-10 text-base text-[#18201D] focus-visible:border-[#1B614B] focus-visible:ring-[#1B614B]"
                {...registerForm.register("name")}
              />
            </div>
            {registerForm.formState.errors.name && (
              <p className="text-sm font-medium text-[#8B2622]">
                {registerForm.formState.errors.name.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="reg-email"
              className="text-sm font-semibold text-[#18201D]"
            >
              Alamat Email
            </Label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A5550]"
                aria-hidden="true"
              />
              <Input
                id="reg-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect="off"
                placeholder="nama@email.com"
                disabled={isAnyPending}
                className="squircle-md h-12 border-[#DCE4DF] bg-white pl-10 text-base text-[#18201D] focus-visible:border-[#1B614B] focus-visible:ring-[#1B614B]"
                {...registerForm.register("email")}
              />
            </div>
            {registerForm.formState.errors.email && (
              <p className="text-sm font-medium text-[#8B2622]">
                {registerForm.formState.errors.email.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="reg-password"
              className="text-sm font-semibold text-[#18201D]"
            >
              Kata Sandi Baru
            </Label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A5550]"
                aria-hidden="true"
              />
              <Input
                id="reg-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Minimal 8 karakter, huruf besar & angka"
                disabled={isAnyPending}
                onKeyUp={handleKeyModifiers}
                className="squircle-md h-12 border-[#DCE4DF] bg-white pl-10 pr-12 text-base text-[#18201D] focus-visible:border-[#1B614B] focus-visible:ring-[#1B614B]"
                {...registerForm.register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"
                }
                className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[#4A5550] transition-colors hover:bg-[#F4F7F5] hover:text-[#18201D]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>

            <div className="space-y-2 pt-1">
              <div className="grid grid-cols-4 gap-1.5">
                {[1, 2, 3, 4].map((level) => (
                  <div
                    key={level}
                    className={cn(
                      "h-1.5 rounded-full transition-colors",
                      strength.score >= level
                        ? strength.score >= 4
                          ? "bg-[#1B614B]"
                          : strength.score >= 2
                            ? "bg-[#D97706]"
                            : "bg-[#B91C1C]"
                        : "bg-[#E2E8E5]"
                    )}
                  />
                ))}
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                {[
                  { ok: strength.checks.length, text: "8+ karakter" },
                  { ok: strength.checks.upper, text: "Huruf besar" },
                  { ok: strength.checks.lower, text: "Huruf kecil" },
                  { ok: strength.checks.number, text: "Angka" },
                ].map((rule) => (
                  <span
                    key={rule.text}
                    className={cn(
                      "inline-flex items-center gap-1",
                      rule.ok ? "font-semibold text-[#1B614B]" : "text-[#6B7671]"
                    )}
                  >
                    <Check className="h-3 w-3" aria-hidden="true" />
                    <span>{rule.text}</span>
                  </span>
                ))}
              </div>
            </div>
            {registerForm.formState.errors.password && (
              <p className="text-sm font-medium text-[#8B2622]">
                {registerForm.formState.errors.password.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="reg-confirm"
              className="text-sm font-semibold text-[#18201D]"
            >
              Konfirmasi Kata Sandi
            </Label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A5550]"
                aria-hidden="true"
              />
              <Input
                id="reg-confirm"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Ulangi kata sandi"
                disabled={isAnyPending}
                className="squircle-md h-12 border-[#DCE4DF] bg-white pl-10 pr-12 text-base text-[#18201D] focus-visible:border-[#1B614B] focus-visible:ring-[#1B614B]"
                {...registerForm.register("confirmPassword")}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={
                  showConfirmPassword
                    ? "Sembunyikan konfirmasi kata sandi"
                    : "Lihat konfirmasi kata sandi"
                }
                className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[#4A5550] transition-colors hover:bg-[#F4F7F5] hover:text-[#18201D]"
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {registerForm.formState.errors.confirmPassword && (
              <p className="text-sm font-medium text-[#8B2622]">
                {registerForm.formState.errors.confirmPassword.message}
              </p>
            )}
          </div>

          {renderVerificationBlock("security-challenge-reg")}

          <Button
            type="submit"
            variant="default"
            size="lg"
            disabled={isAnyPending}
            className="min-h-12 w-full text-base"
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Mendaftarkan Akun...</span>
              </>
            ) : (
              <span>Daftar &amp; Masuk</span>
            )}
          </Button>
        </form>
      )}

      {/* Google OAuth Button Styled Identically to "Lihat Peta Laporan" */}
      <div className="space-y-4">
        <div className="relative flex items-center justify-center">
          <div className="w-full border-t border-[#DCE4DF]" />
          <span className="bg-white px-3 text-xs font-medium text-[#6B7671]">
            atau
          </span>
          <div className="w-full border-t border-[#DCE4DF]" />
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={isAnyPending}
          title={
            googleEnabled
              ? "Masuk menggunakan akun Google"
              : "Memerlukan GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET di .env"
          }
          className="inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full border border-[#DCE4DF] bg-white px-6 text-base font-semibold text-[#0E261E] transition-colors duration-150 hover:border-[#C5D6CC] hover:bg-[#E7EFEA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {googlePending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5 shrink-0"
            >
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.8.14-1.57.38-2.29V6.61H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4-3.1Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4 3.1C6.23 6.87 8.88 4.76 12 4.76Z"
              />
            </svg>
          )}
          <span>
            {mode === "login"
              ? "Masuk dengan Google"
              : "Daftar dengan Google"}
          </span>
        </button>
      </div>

      {/* Clearly Separated 1-Click RBAC Demo Evaluation Strip */}
      <div className="!mt-9 border-t border-dashed border-[#CBD5CE] pt-6">
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="text-sm font-semibold text-[#18201D]">
            Akses Cepat Demo Evaluasi
          </p>
          <span className="font-mono text-xs font-medium text-[#4A5550]">
            3 Peran RBAC
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {DEMO_ROLES.map((item) => {
            const Icon = item.icon;
            const isThisLoading = activeDemoRole === item.role;
            return (
              <button
                key={item.role}
                type="button"
                disabled={isAnyPending}
                onClick={() => handleDemoLogin(item.role)}
                className="squircle-md group flex min-h-14 items-center gap-3 border border-[#DCE4DF] bg-white px-4 py-3 text-left transition-colors hover:border-[#1B614B] hover:bg-[#F8FAF8] active:bg-[#E7EFEA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E7EFEA] text-[#1B614B] transition-colors group-hover:bg-[#1B614B] group-hover:text-white">
                  {isThisLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-[#18201D]">
                    {item.label}
                  </span>
                  <span className="block truncate text-xs text-[#4A5550]">
                    {isThisLoading ? "Memproses..." : item.subtitle}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Forgot Password Dialog (OWASP Anti-User-Enumeration) */}
      <Dialog
        open={forgotOpen}
        onOpenChange={setForgotOpen}
        maxWidthClass="max-w-md"
      >
        <DialogContent
          onClose={() => setForgotOpen(false)}
          className="p-6 sm:p-7"
        >
          <DialogHeader>
            <DialogTitle className="text-xl text-[#18201D]">
              Atur Ulang Kata Sandi
            </DialogTitle>
          </DialogHeader>

          {forgotResult?.success ? (
            <div className="mt-4 space-y-5">
              <div className="squircle-md flex items-start gap-3 border border-[#C6DFD2] bg-[#F2F8F5] p-4 text-sm text-[#14362B]">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#1B614B]"
                  aria-hidden="true"
                />
                <p className="max-w-none leading-[1.55]">
                  {forgotResult.message}
                </p>
              </div>
              <Button
                type="button"
                variant="default"
                size="lg"
                onClick={() => setForgotOpen(false)}
                className="w-full"
              >
                Kembali ke Halaman Masuk
              </Button>
            </div>
          ) : (
            <form
              onSubmit={handleForgotSubmit}
              className="mt-4 space-y-4"
              noValidate
            >
              <p className="max-w-none text-sm leading-[1.6] text-[#4A5550]">
                Masukkan alamat email akun Civic Care Anda untuk menerima
                panduan pengaturan ulang kata sandi.
              </p>

              <div className="space-y-2">
                <Label
                  htmlFor="forgot-email"
                  className="text-sm font-semibold text-[#18201D]"
                >
                  Alamat Email
                </Label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A5550]"
                    aria-hidden="true"
                  />
                  <Input
                    id="forgot-email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    autoCorrect="off"
                    value={forgotEmail}
                    onChange={(e) => {
                      setForgotEmail(e.target.value);
                      if (forgotResult && !forgotResult.success) {
                        setForgotResult(null);
                      }
                    }}
                    placeholder="nama@email.com"
                    className="squircle-md h-12 border-[#DCE4DF] bg-white pl-10 text-base text-[#18201D] focus-visible:border-[#1B614B] focus-visible:ring-[#1B614B]"
                  />
                </div>
                {forgotResult && !forgotResult.success && (
                  <p className="text-sm font-medium text-[#8B2622]">
                    {forgotResult.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                variant="default"
                size="lg"
                disabled={forgotPending}
                className="min-h-12 w-full text-base"
              >
                {forgotPending ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Mengirim Panduan...</span>
                  </>
                ) : (
                  <span>Kirim Panduan Reset</span>
                )}
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
