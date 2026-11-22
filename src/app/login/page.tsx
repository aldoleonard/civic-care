import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Masuk Portal | CivicCare Kabupaten Cirebon",
  description:
    "Masuk ke Platform Pengaduan Layanan Publik & Surveilans Kesehatan Kabupaten Cirebon menggunakan akun kredensial atau Akses Demo Instan 1-Click.",
};

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#F5F4EE]">
      <div className="border-b border-[#2A5244] bg-[#14362B] py-10 text-white sm:py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-[#C2CEC8]">
            Pemerintah Kabupaten Cirebon · Gerbang Autentikasi Terpadu
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
            Portal Akses Warga, Tim Lapangan, &amp; Pusat Pantauan
          </h1>
          <p className="mt-2 max-w-[60ch] text-base leading-relaxed text-[#E8ECE9]">
            Gunakan kredensial resmi Anda atau pilih salah satu peran evaluasi
            1-Click Demo di sebelah kanan untuk menguji hak akses RBAC secara
            langsung.
          </p>
        </div>
      </div>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <LoginForm />
      </main>

      <footer className="border-t border-[#D8D6CC] bg-white py-6 text-center text-sm text-[#4A5550]">
        CivicCare Kabupaten Cirebon · Dilindungi Kontrol Akses RBAC &amp; Buku
        Besar Audit Permanen
      </footer>
    </div>
  );
}
