import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CivicCare — Spatial Public Service Complaint & Surveillance Platform",
  description:
    "Platform pelaporan infrastruktur publik berbasis geospasial, antrean tindak lanjut petugas lapangan, dan pusat pengawasan analitik waktu nyata.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
