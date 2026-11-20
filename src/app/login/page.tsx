import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Masuk | CivicCare Kabupaten Cirebon",
  description:
    "Masuk ke Platform Pengaduan Layanan Publik & Surveilans Kesehatan Kabupaten Cirebon dengan autentikasi kredensial atau Akses Demo Instan 1-Click.",
};

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col justify-center bg-zinc-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-5xl space-y-6">
        <LoginForm />

        <footer className="text-center text-xs text-zinc-500">
          CivicCare • Platform Pengaduan Layanan Publik &amp; Surveilans
          Kesehatan Kabupaten Cirebon
        </footer>
      </div>
    </div>
  );
}
