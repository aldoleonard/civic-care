import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  BookOpen,
  Bug,
  Camera,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  CloudRain,
  Construction,
  Droplets,
  FilePlus2,
  GitBranch,
  HelpCircle,
  Lightbulb,
  Lock,
  MapPin,
  ScrollText,
  ShieldCheck,
  Sparkles,
  Wind,
} from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { CivicCareLogo } from "@/components/layout/civiccare-logo";
import { DomainBadge } from "@/components/reports/domain-badge";
import {
  TicketLookupStrip,
  type PublicLookupTicket,
} from "@/components/landing/ticket-lookup-strip";
import { SpatialMapWrapper } from "@/components/maps/spatial-map-wrapper";
import type { SpatialMapRecord } from "@/components/maps/spatial-surveillance-map";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title:
    "CivicCare Kabupaten Cirebon — Portal Pengaduan Layanan Publik & Surveilans Kesehatan",
  description:
    "Platform CivicTech terpadu Pemerintah Kabupaten Cirebon untuk pengaduan infrastruktur publik, manajemen work order lapangan, surveilans penyakit & sanitasi, serta buletin resmi.",
};

function formatDateID(date: Date | null): string {
  if (!date) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

const THREE_STEPS = [
  {
    step: "01",
    title: "Foto & Tandai Titik Lokasi",
    description:
      "Unggah foto kondisi jalan rusak, lampu PJU padam, drainase tersumbat, atau sarang jentik penyakit, lalu klik lokasi kecamatan di peta Kabupaten Cirebon.",
    icon: Camera,
    badge: "Kurang dari 2 Menit",
  },
  {
    step: "02",
    title: "Verifikasi & Target Tenggat SLA",
    description:
      "Petugas memverifikasi laporan Anda, menetapkan tingkat prioritas (Rendah hingga Darurat), serta memasang target batas waktu penyelesaian (SLA).",
    icon: ClipboardCheck,
    badge: "Transparan & Terukur",
  },
  {
    step: "03",
    title: "Penanganan & Bukti Foto Tuntas",
    description:
      "Tim lapangan diterjunkan ke lokasi dan wajib mengunggah foto hasil penanganan (Before vs After) sebelum laporan dinyatakan selesai.",
    icon: CheckCircle2,
    badge: "Bukti Nyata di Peta",
  },
];

const FAQ_ITEMS = [
  {
    question: "Apakah identitas dan nomor telepon saya aman saat melapor?",
    answer:
      "Sangat aman. Sesuai standar keamanan CivicCare (OWASP Privacy by Design), nama, email, dan nomor telepon pelapor TIDAK PERNAH ditampilkan di peta publik maupun halaman pencarian tiket. Data kontak hanya dapat dilihat oleh petugas resmi untuk koordinasi lapangan.",
  },
  {
    question: "Apa saja yang bisa dilaporkan warga Kabupaten Cirebon di CivicCare?",
    answer:
      "Anda dapat melaporkan dua bidang utama: (1) Infrastruktur Publik seperti jalan/jembatan rusak, lampu PJU mati, dan drainase/banjir; serta (2) Kesehatan & Sanitasi seperti klaster demam berdarah (DBD)/jentik nyamuk, keluhan ISPA/polusi udara, dan pencemaran air bersih/sampah.",
  },
  {
    question: "Bagaimana cara memantau laporan jika saya orang awam atau lansia?",
    answer:
      "Setiap laporan mendapatkan Nomor Tiket unik (contoh: CC-20261119-0001). Anda cukup mengetik nomor tersebut pada kotak hijau 'Lacak Status Tiket' di halaman depan ini tanpa perlu login ulang.",
  },
  {
    question: "Apakah layanan pelaporan CivicCare ini dipungut biaya?",
    answer:
      "100% Gratis. Seluruh layanan pengaduan infrastruktur, tindak lanjut surveilans kesehatan, dan akses buletin edukasi Kabupaten Cirebon tidak dipungut biaya apa pun.",
  },
];

function getCategoryIcon(iconName: string) {
  switch (iconName) {
    case "Construction":
      return Construction;
    case "Lightbulb":
      return Lightbulb;
    case "CloudRain":
      return CloudRain;
    case "Bug":
      return Bug;
    case "Wind":
      return Wind;
    case "Droplets":
      return Droplets;
    default:
      return ShieldCheck;
  }
}

export default async function LandingPage() {
  const session = await auth();
  const user = session?.user
    ? {
        id: session.user.id,
        name: session.user.name ?? "Pengguna CivicCare",
        role: session.user.role,
      }
    : null;

  const canReportDirectly =
    user?.role === "WARGA" || user?.role === "ADMIN";
  const reportCtaHref = canReportDirectly ? "/warga/lapor" : "/login";

  // Privacy-safe public queries:
  // Strictly VERIFIED, IN_PROGRESS, RESOLVED only, and zero reporter PII.
  const [publicReportsRaw, categories, districts, latestPosts] =
    await Promise.all([
      prisma.report.findMany({
        where: {
          status: { in: ["VERIFIED", "IN_PROGRESS", "RESOLVED"] },
        },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          ticketNumber: true,
          title: true,
          status: true,
          priority: true,
          latitude: true,
          longitude: true,
          addressDetail: true,
          evidenceImageUrl: true,
          resolutionImageUrl: true,
          resolutionNote: true,
          categoryId: true,
          districtId: true,
          createdAt: true,
          targetDate: true,
          resolvedAt: true,
          category: { select: { name: true, domain: true } },
          district: { select: { name: true, code: true } },
        },
      }),
      prisma.category.findMany({
        where: { isActive: true },
        orderBy: [{ domain: "asc" }, { name: "asc" }],
        select: {
          id: true,
          name: true,
          slug: true,
          domain: true,
          icon: true,
          description: true,
          _count: { select: { reports: true } },
        },
      }),
      prisma.district.findMany({
        where: { isActive: true },
        orderBy: { code: "asc" },
        select: { id: true, name: true, code: true },
      }),
      prisma.blogPost.findMany({
        where: { status: "PUBLISHED" },
        orderBy: { publishedAt: "desc" },
        take: 3,
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          coverImageUrl: true,
          publishedAt: true,
          category: { select: { name: true, domain: true } },
          author: { select: { name: true } },
        },
      }),
    ]);

  const publicMapReports: SpatialMapRecord[] = publicReportsRaw.map((r) => ({
    id: r.id,
    ticketNumber: r.ticketNumber,
    title: r.title,
    status: r.status,
    priority: r.priority,
    latitude: r.latitude,
    longitude: r.longitude,
    evidenceImageUrl: r.evidenceImageUrl,
    categoryId: r.categoryId,
    categoryName: r.category.name,
    categoryDomain: r.category.domain,
    districtId: r.districtId,
    districtName: r.district.name,
    districtCode: r.district.code,
  }));

  const lookupTickets: PublicLookupTicket[] = publicReportsRaw.map((r) => ({
    id: r.id,
    ticketNumber: r.ticketNumber,
    title: r.title,
    status: r.status,
    priority: r.priority,
    categoryName: r.category.name,
    categoryDomain: r.category.domain,
    districtName: r.district.name,
    addressDetail: r.addressDetail,
    evidenceImageUrl: r.evidenceImageUrl,
    resolutionImageUrl: r.resolutionImageUrl,
    resolutionNote: r.resolutionNote,
    createdAtLabel: formatDateID(r.createdAt),
    targetDateLabel: formatDateID(r.targetDate),
    resolvedAtLabel: formatDateID(r.resolvedAt),
  }));

  const totalMonitored = publicMapReports.length;
  const infraMonitored = publicMapReports.filter(
    (r) => r.categoryDomain === "INFRASTRUCTURE"
  ).length;
  const healthMonitored = publicMapReports.filter(
    (r) => r.categoryDomain === "HEALTH_SANITATION"
  ).length;
  const activeHealthSanitation = publicMapReports.filter(
    (r) =>
      r.categoryDomain === "HEALTH_SANITATION" &&
      (r.status === "VERIFIED" || r.status === "IN_PROGRESS")
  ).length;
  const totalResolved = publicMapReports.filter(
    (r) => r.status === "RESOLVED"
  ).length;
  const totalDistricts = districts.length;
  const featuredTicket = lookupTickets[0];

  return (
    <div className="min-h-screen bg-[#F4F6F3] text-zinc-950">
      {/* SECTION 1: Sticky Co-Branded Public Navbar */}
      <PublicNavbar user={user} />

      {/* SECTION 2: Modern Editorial Hero + Official Digital Work Order Showcase Card (Ref Image 1 & 2) */}
      <section className="relative overflow-hidden border-b border-zinc-200/90 bg-[#F4F6F3] py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left 7 Cols: Bold All-Age Friendly Editorial Pitch */}
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-800/15 bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#072620] sm:text-sm">
                <span className="h-2 w-2 rounded-full bg-[#0D6E5E]" />
                <span>Pemerintah Kabupaten Cirebon • Portal CivicTech Terpadu</span>
              </div>

              <h1 className="font-display text-3xl font-bold leading-[1.12] tracking-tight text-zinc-950 sm:text-5xl lg:text-[52px]">
                Layanan Pengaduan Publik &amp;{" "}
                <span className="text-[#0D6E5E]">Surveilans Kesehatan</span>{" "}
                Kabupaten Cirebon
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-zinc-700 sm:text-lg">
                Satu pintu pelaporan warga untuk kerusakan{" "}
                <strong className="font-semibold text-zinc-950">
                  infrastruktur jalan, PJU, &amp; drainase
                </strong>{" "}
                sekaligus pemetaan cepat{" "}
                <strong className="font-semibold text-zinc-950">
                  wabah DBD, ISPA, &amp; sanitasi lingkungan
                </strong>{" "}
                dengan target penyelesaian (SLA) yang transparan dan mudah
                dipantau semua kalangan usia.
              </p>

              {/* 3 Friendly Feature Chips (Ref Image 1) */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <span className="inline-flex items-center gap-2 rounded-full border border-zinc-300/90 bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-800 sm:text-sm">
                  <CheckCircle2 className="h-4 w-4 text-[#0D6E5E]" />
                  100% Gratis &amp; Transparan
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-zinc-300/90 bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-800 sm:text-sm">
                  <MapPin className="h-4 w-4 text-[#0D6E5E]" />
                  Titik Peta GPS Presisi
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-zinc-300/90 bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-800 sm:text-sm">
                  <Lock className="h-4 w-4 text-[#0D6E5E]" />
                  Identitas Pelapor Dilindungi
                </span>
              </div>

              {/* Large Capsule Primary & Secondary CTAs */}
              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
                <Link href={reportCtaHref}>
                  <Button
                    variant="default"
                    size="xl"
                    className="w-full sm:w-auto"
                  >
                    <FilePlus2 className="h-5 w-5 text-[#D9F99D]" />
                    <span>Buat Laporan Sekarang</span>
                    <ArrowRight className="h-5 w-5" />
                  </Button>
                </Link>
                <Link href="/login">
                  <Button
                    variant="outline"
                    size="xl"
                    className="w-full sm:w-auto"
                  >
                    <span>Evaluasi 1-Click Demo</span>
                  </Button>
                </Link>
              </div>
            </div>

            {/* Right 5 Cols: Official CivicCare Digital Work-Order Preview Card (Ref Image 1 Dark Green Card) */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl border-2 border-emerald-800/70 bg-[#072620] p-6 text-white sm:p-7">
                {/* Top Card Header */}
                <div className="flex items-center justify-between gap-3 border-b border-emerald-800/70 pb-4">
                  <CivicCareLogo theme="dark" size="sm" showSubtitle={false} />
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D9F99D] px-3 py-1 font-mono text-xs font-bold text-[#072620]">
                    <Sparkles className="h-3.5 w-3.5" />
                    WORK ORDER RESMI
                  </span>
                </div>

                {/* Featured Live Ticket Details */}
                <div className="mt-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-emerald-300/80">
                        CONTOH TIKET TERPANTAU
                      </p>
                      <p className="font-mono text-lg font-bold text-[#D9F99D] sm:text-xl">
                        {featuredTicket?.ticketNumber ?? "CC-20261119-0001"}
                      </p>
                    </div>
                    <span className="rounded-full border border-emerald-600/80 bg-emerald-950/90 px-3 py-1 text-xs font-semibold text-emerald-200">
                      {featuredTicket?.districtName ?? "Kecamatan Sumber"}
                    </span>
                  </div>

                  <div className="rounded-2xl border border-emerald-800/80 bg-[#0B352C] p-4">
                    <p className="line-clamp-2 text-base font-bold leading-snug text-white">
                      {featuredTicket?.title ??
                        "Jalan Berlubang Dalam di Koridor Sumber–Kedawung Dekat Simpang Tukmudal"}
                    </p>
                    <p className="mt-2 font-mono text-xs text-emerald-200/80">
                      Kategori:{" "}
                      {featuredTicket?.categoryName ?? "Jalan & Jembatan Rusak"}{" "}
                      • SLA:{" "}
                      {featuredTicket?.targetDateLabel ?? "Terjadwal Aktif"}
                    </p>
                  </div>

                  {/* Mini 3-Role Demo Switcher inside Hero Card */}
                  <div className="space-y-2 pt-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300/80">
                      Uji Coba 3 Peran Sistem (1-Click Login):
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      <Link
                        href="/login"
                        className="rounded-xl border border-emerald-800/80 bg-[#0B352C]/80 px-3 py-2.5 text-center transition-colors hover:border-[#D9F99D] hover:bg-[#0B352C]"
                      >
                        <span className="block text-xs font-bold text-[#D9F99D]">
                          WARGA
                        </span>
                        <span className="mt-0.5 block text-[11px] text-emerald-100/80">
                          Pelapor
                        </span>
                      </Link>
                      <Link
                        href="/login"
                        className="rounded-xl border border-emerald-800/80 bg-[#0B352C]/80 px-3 py-2.5 text-center transition-colors hover:border-[#D9F99D] hover:bg-[#0B352C]"
                      >
                        <span className="block text-xs font-bold text-[#D9F99D]">
                          PETUGAS
                        </span>
                        <span className="mt-0.5 block text-[11px] text-emerald-100/80">
                          Triase &amp; SLA
                        </span>
                      </Link>
                      <Link
                        href="/login"
                        className="rounded-xl border border-emerald-800/80 bg-[#0B352C]/80 px-3 py-2.5 text-center transition-colors hover:border-[#D9F99D] hover:bg-[#0B352C]"
                      >
                        <span className="block text-xs font-bold text-[#D9F99D]">
                          ADMIN
                        </span>
                        <span className="mt-0.5 block text-[11px] text-emerald-100/80">
                          Analitik &amp; CMS
                        </span>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: "CIVICCARE DALAM ANGKA" Full-Width Big Telemetry Bar (Ref Image 1 & 2) */}
      <section className="border-b border-zinc-200/90 bg-white py-10 sm:py-12">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
          <div className="mb-6 text-center">
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#0D6E5E] sm:text-sm">
              TRANSPARANSI DATA WAKTU NYATA • KABUPATEN CIREBON
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 divide-zinc-200 lg:grid-cols-4 lg:divide-x">
            <div className="px-4 text-center">
              <p className="font-display text-4xl font-bold tabular-nums tracking-tight text-zinc-950 sm:text-5xl">
                {totalMonitored}
              </p>
              <p className="mt-2 text-sm font-bold text-zinc-900 sm:text-base">
                Total Laporan Terpantau
              </p>
              <p className="mt-0.5 font-mono text-xs text-zinc-500">
                {infraMonitored} Infrastruktur • {healthMonitored} Kesehatan
              </p>
            </div>

            <div className="px-4 text-center">
              <p className="font-display text-4xl font-bold tabular-nums tracking-tight text-[#0D6E5E] sm:text-5xl">
                {totalResolved}
              </p>
              <p className="mt-2 text-sm font-bold text-zinc-900 sm:text-base">
                Work Order &amp; Kasus Tuntas
              </p>
              <p className="mt-0.5 text-xs text-zinc-500">
                Terverifikasi dengan foto Before-After
              </p>
            </div>

            <div className="px-4 text-center">
              <p className="font-display text-4xl font-bold tabular-nums tracking-tight text-amber-600 sm:text-5xl">
                {activeHealthSanitation}
              </p>
              <p className="mt-2 text-sm font-bold text-zinc-900 sm:text-base">
                Surveilans Kesehatan Aktif
              </p>
              <p className="mt-0.5 text-xs text-zinc-500">
                Penanganan DBD, ISPA &amp; Sanitasi
              </p>
            </div>

            <div className="px-4 text-center">
              <p className="font-display text-4xl font-bold tabular-nums tracking-tight text-zinc-950 sm:text-5xl">
                {totalDistricts}
              </p>
              <p className="mt-2 text-sm font-bold text-zinc-900 sm:text-base">
                Kecamatan Prioritas Aktif
              </p>
              <p className="mt-0.5 font-mono text-xs text-zinc-500">
                Sumber, Kedawung, Palimanan, dll.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: Interactive Quick Ticket Tracker Banner (Ref Image 1 "Verify a Freelancer") */}
      <section
        id="lacak-tiket"
        className="mx-auto max-w-[1380px] px-4 pt-12 sm:px-6 sm:pt-16 lg:px-8"
      >
        <TicketLookupStrip tickets={lookupTickets} />
      </section>

      {/* SECTION 5: "CARA MELAPOR DALAM 3 LANGKAH MUDAH" (Ref Image 1 "Apply in 3 Steps") */}
      <section
        id="cara-lapor"
        className="mx-auto max-w-[1380px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex rounded-full border border-emerald-800/15 bg-white px-3.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-[#0D6E5E]">
              PANDUAN RAMAH SEMUA USIA
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-zinc-950 sm:text-4xl">
              Melapor &amp; Memantau dalam 3 Langkah Mudah
            </h2>
          </div>
          <p className="max-w-md text-base text-zinc-600">
            Dirancang sederhana agar seluruh warga Kabupaten Cirebon—dari pelajar
            hingga orang tua—dapat melapor tanpa bingung.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {THREE_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.step}
                className="relative flex flex-col justify-between p-6 sm:p-7"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#072620] font-display text-lg font-bold text-[#D9F99D]">
                      {item.step}
                    </span>
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#0D6E5E]">
                      {item.badge}
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-bold text-zinc-950">
                    {item.title}
                  </h3>

                  <p className="text-base leading-relaxed text-zinc-600">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center gap-2 border-t border-zinc-100 pt-4 text-xs font-semibold text-[#0D6E5E]">
                  <Icon className="h-4 w-4" />
                  <span>Tercatat Otomatis di Buku Besar Audit</span>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* SECTION 6: Dark Civic Forest Anchor Section — 6 Cakupan Layanan Hybrid (Ref Image 1 & 3) */}
      <section className="bg-[#072620] py-14 text-white sm:py-20">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-emerald-800/70 pb-8 lg:flex-row lg:items-end">
            <div className="space-y-2">
              <span className="inline-flex rounded-full bg-[#D9F99D] px-3.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-[#072620]">
                DUA DOMAIN TERPADU • 6 BIDANG PRIORITAS
              </span>
              <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
                Apa Saja yang Dapat Anda Laporkan &amp; Pantau?
              </h2>
            </div>
            <p className="max-w-xl text-base leading-relaxed text-emerald-100/80">
              CivicCare menyatukan penanganan{" "}
              <strong className="text-white">Infrastruktur Publik</strong> dan{" "}
              <strong className="text-white">
                Surveilans Penyakit &amp; Sanitasi Lingkungan
              </strong>{" "}
              dalam satu peta mitigasi Kabupaten Cirebon.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => {
              const Icon = getCategoryIcon(cat.icon);
              const isInfra = cat.domain === "INFRASTRUCTURE";
              return (
                <div
                  key={cat.id}
                  className="flex flex-col justify-between rounded-2xl border border-emerald-800/80 bg-[#0B352C]/90 p-6 transition-colors hover:border-[#D9F99D]/70"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#072620] text-[#D9F99D]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          isInfra
                            ? "bg-slate-800 text-slate-200"
                            : "bg-emerald-900/90 text-[#D9F99D]"
                        }`}
                      >
                        {isInfra
                          ? "Infrastruktur Publik"
                          : "Kesehatan & Sanitasi"}
                      </span>
                    </div>

                    <h3 className="font-display text-xl font-bold text-white">
                      {cat.name}
                    </h3>

                    <p className="text-sm leading-relaxed text-emerald-100/80 sm:text-base">
                      {cat.description ??
                        "Laporan warga diverifikasi petugas dengan target waktu SLA terukur."}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-emerald-800/60 pt-4 text-xs sm:text-sm">
                    <span className="font-mono font-semibold text-emerald-300">
                      {cat._count.reports} laporan tercatat
                    </span>
                    <Link
                      href={reportCtaHref}
                      className="inline-flex items-center gap-1 font-bold text-[#D9F99D] hover:underline"
                    >
                      <span>Laporkan</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 7: Interactive Public Spatial Surveillance Map (Ref Image 2 Large Map) */}
      <section
        id="peta-pantauan"
        className="mx-auto max-w-[1380px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
      >
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex rounded-full border border-emerald-800/15 bg-white px-3.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-[#0D6E5E]">
              GIS SPASIAL KABUPATEN CIREBON
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-zinc-950 sm:text-4xl">
              Peta Pantauan Infrastruktur &amp; Surveilans Kesehatan
            </h2>
            <p className="mt-1 max-w-3xl text-base text-zinc-600">
              Gunakan tombol domain di bawah untuk memfilter sebaran work order
              infrastruktur maupun titik penanganan penyakit/sanitasi di 5
              kecamatan prioritas.
            </p>
          </div>
          <span className="rounded-full border border-zinc-300 bg-white px-3.5 py-1.5 font-mono text-xs font-semibold tabular-nums text-zinc-700">
            Pusat Peta: -6.7400, 108.5100
          </span>
        </div>

        <Card className="p-5 sm:p-7">
          <SpatialMapWrapper
            reports={publicMapReports}
            categories={categories}
            districts={districts}
            allowedStatuses={["VERIFIED", "IN_PROGRESS", "RESOLVED"]}
            detailBasePath={
              user?.role === "ADMIN" || user?.role === "PETUGAS"
                ? "/petugas/laporan"
                : null
            }
            heightClass="h-[380px] sm:h-[460px] lg:h-[540px]"
          />
        </Card>
      </section>

      {/* SECTION 8: Latest Official Bulletins + All-Age FAQ Accordion (Ref Image 1 & 3) */}
      <section className="border-t border-zinc-200/90 bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-[1380px] space-y-16 px-4 sm:px-6 lg:px-8">
          {/* 8A: 3 Latest Bulletins */}
          <div>
            <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex rounded-full border border-emerald-800/15 bg-[#F4F6F3] px-3.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-[#0D6E5E]">
                  INFORMASI TERVERIFIKASI
                </span>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-zinc-950 sm:text-4xl">
                  Buletin Publik &amp; Edukasi Kesehatan Terbaru
                </h2>
                <p className="mt-1 text-base text-zinc-600">
                  Peringatan dini penyakit, jadwal fogging, progres perbaikan
                  infrastruktur, dan panduan keamanan pelaporan warga.
                </p>
              </div>
              <Link href="/blog">
                <Button variant="outline" size="lg">
                  <span>Lihat Semua Buletin</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>

            {latestPosts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-zinc-300 bg-[#F4F6F3] px-6 py-12 text-center text-base text-zinc-500">
                Belum ada buletin resmi yang diterbitkan saat ini.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {latestPosts.map((post) => (
                  <Link
                    key={post.id}
                    href={`/blog/${post.slug}`}
                    className="group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D6E5E]"
                  >
                    <Card className="flex h-full flex-col overflow-hidden transition-colors group-hover:border-[#0D6E5E]">
                      <div className="aspect-[16/9] w-full overflow-hidden border-b border-zinc-200 bg-zinc-100">
                        {post.coverImageUrl ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={post.coverImageUrl}
                            alt={post.title}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-zinc-400">
                            <BookOpen className="h-7 w-7" />
                          </div>
                        )}
                      </div>

                      <CardContent className="flex flex-1 flex-col justify-between p-6">
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {post.category?.domain && (
                                <DomainBadge domain={post.category.domain} />
                              )}
                              <span className="inline-flex rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-xs font-semibold text-zinc-700">
                                {post.category?.name ?? "Keamanan & Edukasi"}
                              </span>
                            </div>
                            <time className="font-mono text-xs tabular-nums text-zinc-500">
                              {formatDateID(post.publishedAt)}
                            </time>
                          </div>

                          <h3 className="line-clamp-2 font-display text-lg font-bold leading-snug text-zinc-950 group-hover:text-[#0D6E5E] sm:text-xl">
                            {post.title}
                          </h3>

                          <p className="line-clamp-3 text-sm leading-relaxed text-zinc-600 sm:text-base">
                            {post.excerpt}
                          </p>
                        </div>

                        <div className="mt-5 flex items-center justify-between border-t border-zinc-100 pt-4 text-sm">
                          <span className="truncate font-medium text-zinc-500">
                            {post.author.name}
                          </span>
                          <span className="shrink-0 font-bold text-[#0D6E5E]">
                            Baca Artikel →
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* 8B: Citizen FAQ & Security Transparency (Ref Image 1 & 3) */}
          <div className="grid grid-cols-1 gap-8 border-t border-zinc-200 pt-14 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-800/15 bg-[#F4F6F3] px-3.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-[#0D6E5E]">
                <HelpCircle className="h-3.5 w-3.5" />
                PUSAT BANTUAN WARGA
              </span>
              <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
                Pertanyaan yang Sering Diajukan (FAQ)
              </h2>
              <p className="text-base leading-relaxed text-zinc-600">
                Penjelasan singkat mengenai keamanan privasi pelapor, cara kerja
                tenggat SLA petugas, dan kemudahan pelacakan tiket bagi seluruh
                warga Kabupaten Cirebon.
              </p>
            </div>

            <div className="space-y-3 lg:col-span-7">
              {FAQ_ITEMS.map((faq, idx) => (
                <details
                  key={faq.question}
                  open={idx === 0}
                  className="group rounded-2xl border border-zinc-200 bg-[#F4F6F3]/70 p-5 open:bg-white"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-zinc-950 sm:text-lg">
                    <span>{faq.question}</span>
                    <ChevronDown className="h-5 w-5 shrink-0 text-[#0D6E5E] transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="mt-3 border-t border-zinc-200/80 pt-3 text-sm leading-relaxed text-zinc-600 sm:text-base">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 9: Authoritative Civic Dark Footer + Watermark (Ref Image 1, 2, 3) */}
      <footer className="overflow-hidden bg-[#051C17] text-white">
        <div className="mx-auto max-w-[1380px] px-4 pt-14 sm:px-6 lg:px-8">
          {/* 3-Pillar Security & Governance Assurance Strip */}
          <div className="grid grid-cols-1 gap-6 rounded-2xl border border-emerald-800/60 bg-[#072620] p-6 md:grid-cols-3 sm:p-8">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0B352C] text-[#D9F99D]">
                <Lock className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display text-base font-bold text-white">
                  Kontrol Akses Berlapis (RBAC)
                </h3>
                <p className="text-sm leading-relaxed text-emerald-100/75">
                  Isolasi hak akses Warga, Petugas Lapangan, dan Admin di Edge
                  Middleware maupun Server Action.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0B352C] text-[#D9F99D]">
                <GitBranch className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display text-base font-bold text-white">
                  Alur Proyek &amp; SLA Deterministik
                </h3>
                <p className="text-sm leading-relaxed text-emerald-100/75">
                  Setiap laporan melalui tahapan triase, target tenggat SLA,
                  hingga bukti foto penyelesaian yang sah.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0B352C] text-[#D9F99D]">
                <ScrollText className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display text-base font-bold text-white">
                  Buku Besar Audit Permanen
                </h3>
                <p className="text-sm leading-relaxed text-emerald-100/75">
                  Seluruh transisi status work order dan publikasi buletin
                  terekam atomik dan bersifat read-only.
                </p>
              </div>
            </div>
          </div>

          {/* Footer Navigation Columns */}
          <div className="mt-10 flex flex-col justify-between gap-8 border-t border-emerald-900/80 py-10 md:flex-row md:items-center">
            <div className="space-y-3">
              <CivicCareLogo theme="dark" size="lg" />
              <p className="max-w-md text-sm leading-relaxed text-emerald-200/75">
                Platform Pengaduan Layanan Publik, Manajemen Proyek Lapangan,
                dan Surveilans Kesehatan Masyarakat Kabupaten Cirebon.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link href="/#cara-lapor">
                <Button variant="ghost" className="text-emerald-100 hover:bg-emerald-900/60 hover:text-white">
                  Cara Melapor
                </Button>
              </Link>
              <Link href="/#lacak-tiket">
                <Button variant="ghost" className="text-emerald-100 hover:bg-emerald-900/60 hover:text-white">
                  Lacak Tiket
                </Button>
              </Link>
              <Link href="/blog">
                <Button variant="ghost" className="text-emerald-100 hover:bg-emerald-900/60 hover:text-white">
                  Buletin &amp; Edukasi
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="lime">
                  Masuk / 1-Click Demo
                </Button>
              </Link>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-2 border-t border-emerald-900/70 py-5 text-xs text-emerald-300/70 sm:flex-row">
            <span>
              &copy; {new Date().getFullYear()} CivicCare Kabupaten Cirebon •
              Purwarupa Akademik &amp; Portofolio Rekayasa Perangkat Lunak
            </span>
            <span className="font-mono">
              OWASP Top 10 Hardened • Next.js 15 • Prisma • Leaflet GIS
            </span>
          </div>
        </div>

        {/* Subtle Giant Architectural Watermark (Inspired by Reference Image 1 Footer) */}
        <div
          aria-hidden="true"
          className="select-none overflow-hidden text-center font-display text-[11vw] font-bold leading-none tracking-tighter text-emerald-950/60"
        >
          KABUPATEN CIREBON
        </div>
      </footer>
    </div>
  );
}
