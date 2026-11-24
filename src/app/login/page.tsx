import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Camera, MapPin, Navigation } from "lucide-react";
import { createHumanChallenge } from "@/lib/security/auth-guard";
import { CivicCareLogo } from "@/components/layout/civiccare-logo";
import { LoginForm } from "@/components/auth/login-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Masuk & Daftar",
  description:
    "Masuk atau daftar akun warga ke Portal Pengaduan Infrastruktur dan Kesehatan Kabupaten Cirebon.",
};

const PLATFORM_FEATURES = [
  {
    icon: MapPin,
    title: "Kirim Laporan dengan Lokasi",
    description:
      "Sertakan foto lapangan dan titik peta agar tim dinas langsung menemukan lokasi.",
  },
  {
    icon: Navigation,
    title: "Lacak Progres di Peta Cirebon",
    description:
      "Lihat status penanganan dari verifikasi sampai pengerjaan tanpa perlu bolak-balik bertanya.",
  },
  {
    icon: Camera,
    title: "Bukti Foto Setelah Selesai",
    description:
      "Setiap tiket ditutup bersama foto hasil perbaikan dan catatan resmi petugas.",
  },
];

export default function LoginPage() {
  const initialChallenge = createHumanChallenge();
  const googleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  );
  const recaptchaSiteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ?? "";

  return (
    <div className="grid min-h-[100dvh] grid-cols-1 bg-white text-[#18201D] lg:grid-cols-12">
      {/* Left Editorial Brand & Feature Panel (Sticky Full-Viewport on Desktop) */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#0E261E] p-10 text-white lg:sticky lg:top-0 lg:col-span-5 lg:flex lg:h-[100dvh] xl:p-14">
        {/* Clean Cirebon Landscape Photograph (Zero Clashing SVG Overlay) */}
        <div className="pointer-events-none absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/photos/hero-cirebon.jpg"
            alt=""
            aria-hidden="true"
            className="h-full w-full object-cover object-center opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0E261E]/75 via-[#0E261E]/70 to-[#0E261E]/95" />
        </div>

        <div className="relative z-10 flex items-center justify-between">
          <Link
            href="/"
            className="squircle-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <CivicCareLogo size="md" theme="dark" />
          </Link>
        </div>

        <div className="relative z-10 my-auto py-12">
          <p className="text-sm font-semibold text-[#A5D1BC]">
            Pemerintah Kabupaten Cirebon
          </p>
          <h1 className="mt-3 max-w-[18ch] font-display text-4xl font-bold leading-[1.15] tracking-[-0.02em] text-white xl:text-[42px]">
            Lapor Masalah Lingkungan, Pantau Sampai Tuntas
          </h1>
          <p className="mt-4 max-w-[44ch] text-base leading-[1.65] text-[#DCE6E1]">
            Dari jalan rusak dan lampu padam hingga temuan jentik DBD, setiap
            aduan warga tercatat dan dipantau langsung.
          </p>

          <ul className="mt-10 space-y-5 border-t border-white/15 pt-8">
            {PLATFORM_FEATURES.map((item) => {
              const Icon = item.icon;
              return (
                <li
                  key={item.title}
                  className="flex w-full max-w-none items-start gap-4"
                >
                  <span className="squircle-sm mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center bg-white/10 text-[#A5D1BC] ring-1 ring-white/15">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-sm font-bold text-white">
                      {item.title}
                    </h2>
                    <p className="mt-1 text-sm leading-[1.55] text-[#DCE6E1]">
                      {item.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-[#A5D1BC]">
          &copy; {new Date().getFullYear()} Civic Care, Pemerintah Kabupaten
          Cirebon.
        </p>
      </aside>

      {/* Right Auth Workspace (Vertically Balanced on Desktop, Mobile-First Safe Padding) */}
      <main
        id="konten-utama"
        className="flex min-h-[100dvh] flex-col justify-between px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] pt-5 sm:px-8 sm:py-7 lg:col-span-7 lg:px-12 lg:py-8 xl:px-16"
      >
        {/* Top Navigation Row */}
        <div className="mx-auto flex w-full max-w-[520px] shrink-0 items-center justify-between gap-4">
          <Link href="/" className="shrink-0 lg:hidden">
            <CivicCareLogo size="sm" theme="light" />
          </Link>

          <Link
            href="/"
            className="civic-link-underline-tight inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[#1B614B] transition-colors duration-150 hover:text-[#144B3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B] sm:text-base lg:ml-auto"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>

        {/* Vertically Centered Auth Form Container */}
        <div className="mx-auto my-auto w-full max-w-[520px] py-8 sm:py-10 lg:py-8">
          <LoginForm
            initialChallenge={initialChallenge}
            googleEnabled={googleEnabled}
            recaptchaSiteKey={recaptchaSiteKey}
          />
        </div>

        {/* Quiet Desktop Optical Balance Spacer (Aligns Right Form with Left Hero Center) */}
        <div aria-hidden="true" className="hidden h-6 shrink-0 lg:block" />

        {/* Mobile/Tablet Quiet Footer */}
        <p className="mx-auto w-full max-w-[520px] shrink-0 border-t border-[#DCE4DF] pt-5 text-center text-xs text-[#4A5550] lg:hidden">
          &copy; {new Date().getFullYear()} Civic Care, Pemerintah Kabupaten
          Cirebon.
        </p>
      </main>
    </div>
  );
}
