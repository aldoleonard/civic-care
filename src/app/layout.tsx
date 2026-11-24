import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#0E261E" },
  ],
};

export const metadata: Metadata = {
  title: {
    default: "Civic Care | Portal Layanan Kabupaten Cirebon",
    template: "%s | Civic Care",
  },
  description:
    "Lapor jalan rusak, lampu PJU padam, banjir, hingga kasus DBD di Kabupaten Cirebon. Pantau batas waktu pengerjaan dan bukti foto perbaikan langsung di peta.",
  icons: {
    icon: [{ url: "/images/logo-kab-cirebon.svg", type: "image/svg+xml" }],
    shortcut: "/images/logo-kab-cirebon.svg",
    apple: "/images/logo-kab-cirebon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="scroll-pt-24" suppressHydrationWarning>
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
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700&family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=IBM+Plex+Mono:wght@400;500;600;700&family=Outfit:wght@600;700;800&display=swap"
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-white font-sans text-base text-[#18201D] antialiased"
      >
        {children}
      </body>
    </html>
  );
}
