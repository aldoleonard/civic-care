import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title:
    "CivicCare Kabupaten Cirebon — Portal Pengaduan Layanan Publik & Surveilans Kesehatan",
  description:
    "Platform CivicTech terpadu Pemerintah Kabupaten Cirebon untuk pelaporan infrastruktur publik, manajemen work order lapangan, surveilans penyakit & sanitasi, serta buletin resmi.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@600;700&display=swap"
        />
      </head>
      <body className="min-h-screen bg-[#F4F6F3] font-sans text-base text-zinc-950 antialiased">
        {children}
      </body>
    </html>
  );
}
