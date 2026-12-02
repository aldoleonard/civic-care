import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowUpRight,
  BookOpen,
  Bug,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  CloudRain,
  Construction,
  Droplets,
  Lightbulb,
  ShieldCheck,
  Wind,
  Wrench,
} from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { CivicCareLogo } from "@/components/layout/civiccare-logo";
import {
  TicketLookupStrip,
  type PublicLookupTicket,
} from "@/components/landing/ticket-lookup-strip";
import { ScrollReveal } from "@/components/landing/scroll-reveal";
import { SpatialMapWrapper } from "@/components/maps/spatial-map-wrapper";
import type { SpatialMapRecord } from "@/components/maps/spatial-surveillance-map";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: {
    absolute: "Civic Care | Portal Layanan Kabupaten Cirebon",
  },
  description:
    "Lapor jalan rusak, lampu PJU padam, banjir, hingga kasus DBD di Kabupaten Cirebon. Pantau jadwal pengerjaan dan bukti foto perbaikan langsung di peta.",
};

function formatDateID(date: Date | null): string {
  if (!date) return "Belum ditetapkan";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

const KEY_METRICS = [
  {
    value: "40",
    label: "Kecamatan aktif di Cirebon",
  },
  {
    value: "< 24j",
    label: "Target verifikasi petugas",
  },
  {
    value: "1-4 hr",
    label: "Target selesai di lapangan",
  },
  {
    value: "100%",
    label: "Wajib unggah foto bukti",
  },
];

const CATEGORY_SHORT_COPY: Record<string, string> = {
  "jalan-jembatan-rusak": "Jalan berlubang, ambles, atau jembatan retak.",
  "penerangan-jalan-umum": "Lampu jalan padam atau kabel menjuntai.",
  "drainase-mitigasi-banjir": "Selokan mampet atau genangan banjir warga.",
  "surveilans-dbd-vektor": "Kasus DBD, sarang jentik, dan permintaan fogging.",
  "ispa-kualitas-udara": "Asap bakar sampah dekat rumah atau sekolah.",
  "sanitasi-air-limbah": "Air sumur keruh, bau limbah, atau sampah kali.",
};

const PROCESS_STEPS = [
  {
    number: "01",
    duration: "2 Menit",
    title: "Kirim Foto & Lokasi",
    description: "Anda mengunggah foto masalah dan memilih kecamatan.",
    icon: Camera,
  },
  {
    number: "02",
    duration: "< 24 Jam",
    title: "Verifikasi Petugas",
    description: "Petugas memeriksa laporan dan mengunci batas hari kerja.",
    icon: ClipboardCheck,
  },
  {
    number: "03",
    duration: "1-4 Hari",
    title: "Penanganan Lapangan",
    description: "Tim dinas atau puskesmas datang memperbaiki di lokasi.",
    icon: Wrench,
  },
  {
    number: "04",
    duration: "Wajib Foto",
    title: "Terbit Bukti Selesai",
    description: "Petugas mengunggah foto hasil akhir sebelum menutup tiket.",
    icon: CheckCircle2,
  },
];

const FAQ_ITEMS = [
  {
    question: "Apakah nama dan nomor telepon saya terlihat publik?",
    answer:
      "Tidak. Identitas pelapor disembunyikan dari peta dan pencarian tiket, hanya dapat dilihat petugas resmi.",
  },
  {
    question: "Masalah apa saja yang dapat dilaporkan?",
    answer:
      "Fasilitas umum (jalan rusak, lampu jalan, banjir) serta kesehatan lingkungan (DBD, asap sampah, sanitasi air).",
  },
  {
    question: "Bagaimana mengecek laporan tanpa login?",
    answer:
      "Ketik nomor tiket Anda pada kolom pencarian di bagian atas halaman ini untuk membuka jendela status tiket.",
  },
  {
    question: "Kapan laporan saya tampil di peta Cirebon?",
    answer:
      "Segera setelah petugas memverifikasi laporan (maksimal 24 jam) agar data peta bebas laporan ganda.",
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
        name: session.user.name ?? "Pengguna Civic Care",
        role: session.user.role,
      }
    : null;

  const canReportDirectly =
    user?.role === "WARGA" || user?.role === "ADMIN";
  const reportCtaHref = canReportDirectly ? "/warga/lapor" : "/login";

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
        select: {
          id: true,
          name: true,
          code: true,
          _count: { select: { reports: true } },
        },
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

  const infraCategories = categories.filter(
    (c) => c.domain === "INFRASTRUCTURE"
  );
  const healthCategories = categories.filter(
    (c) => c.domain === "HEALTH_SANITATION"
  );

  const resolvedInfraCase =
    lookupTickets.find(
      (t) =>
        t.ticketNumber === "CC-20261119-0004" ||
        (t.status === "RESOLVED" && t.categoryDomain === "INFRASTRUCTURE")
    ) ?? lookupTickets[0];

  const resolvedHealthCase =
    lookupTickets.find(
      (t) =>
        t.ticketNumber === "CC-20261119-0013" ||
        (t.status === "RESOLVED" && t.categoryDomain === "HEALTH_SANITATION")
    ) ?? lookupTickets[1];

  return (
    <div className="min-h-screen bg-white pb-20 text-[#18201D] sm:pb-0">
      {/* SECTION 1: Transparent-to-White Sticky Top Navigation Bar */}
      <PublicNavbar user={user} transparentAtTop />

      <main id="konten-utama">
        {/* SECTION 2: Responsive Full-Height (100svh) Centered Editorial Hero */}
        <section className="relative flex min-h-[100svh] w-full flex-col justify-center overflow-hidden bg-[#0E261E] pb-10 pt-24 text-white sm:pb-12 sm:pt-28">
          {/* Real Full-Bleed Landscape Photograph of Mount Ciremai / Cirebon Region */}
          <div className="pointer-events-none absolute inset-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/photos/hero-cirebon.jpg"
              alt="Lanskap Gunung Ciremai dan Wilayah Kabupaten Cirebon"
              width={1600}
              height={900}
              fetchPriority="high"
              className="h-full w-full object-cover object-center opacity-50"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[#0E261E]/72"
            />
          </div>

          <div className="relative mx-auto w-full max-w-6xl px-5 sm:px-8 lg:px-10">
            <div className="mx-auto max-w-3xl text-center">
              <p
                style={{ animationDelay: "0ms" }}
                className="civic-hero-enter mx-auto text-sm font-medium leading-[1.6] text-[#C2CEC8] sm:text-base"
              >
                Pemerintah Kabupaten Cirebon
              </p>

              <h1
                style={{ animationDelay: "70ms" }}
                className="civic-hero-enter mx-auto mt-3 max-w-[24ch] font-display text-3xl font-bold leading-[1.24] tracking-[-0.02em] text-white sm:text-4xl sm:leading-[1.22] lg:text-[48px] lg:leading-[1.2] xl:text-[54px]"
              >
                Lapor Masalah Jalan hingga Kesehatan Lingkungan.
              </h1>

              <p
                style={{ animationDelay: "140ms" }}
                className="civic-hero-enter mx-auto mt-4 max-w-[46ch] text-base leading-[1.65] text-[#E8ECE9] lg:text-[17px]"
              >
                Kirim foto jalan rusak, lampu padam, banjir, atau sarang nyamuk
                DBD di kecamatan Anda.
              </p>

              <div
                style={{ animationDelay: "200ms" }}
                className="civic-hero-enter mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center"
              >
                <Link
                  href={reportCtaHref}
                  className="relative inline-flex min-h-[48px] items-center justify-center gap-3 rounded-full bg-[#1B614B] px-12 py-1.5 font-semibold text-white transition-[background-color,transform] duration-150 ease-out hover:bg-[#144B3A] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:pl-6 sm:pr-2"
                >
                  <span className="text-sm lg:text-[15px]">Buat Laporan</span>
                  <span className="absolute right-2 flex h-8 w-8 items-center justify-center rounded-full bg-[#14362B] text-white sm:static">
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </Link>

                <Link
                  href="/#peta-pantauan"
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-white px-6 text-sm font-semibold text-[#0E261E] transition-[background-color,transform] duration-150 ease-out hover:bg-[#E7EFEA] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:w-auto lg:text-[15px]"
                >
                  <span>Lihat Peta Laporan</span>
                </Link>
              </div>
            </div>

            {/* Integrated Centered Ticket Lookup Search Bar Inside Hero (Opens Modal on Submit) */}
            <div
              style={{ animationDelay: "260ms" }}
              className="civic-hero-enter mx-auto mt-9 max-w-2xl border-t border-white/15 pt-6"
            >
              <TicketLookupStrip tickets={lookupTickets} centered />
            </div>
          </div>
        </section>

        {/* SECTION 3: Clean 4-Column Big Numeral Stat Strip (Seamless Unified White Canvas) */}
        <section
          aria-label="Ringkasan Standar Layanan"
          className="bg-white pt-12 sm:pt-14"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
            <dl className="grid grid-cols-2 gap-y-7 border-b border-[#DCE4DF] pb-12 sm:grid-cols-4 sm:divide-x sm:divide-[#DCE4DF] sm:pb-14">
              {KEY_METRICS.map((metric, idx) => (
                <ScrollReveal
                  key={metric.label}
                  delayMs={idx * 70}
                  className={idx === 0 ? "sm:pr-6" : "sm:px-7"}
                >
                  <dt className="font-display text-3xl font-bold tracking-[-0.02em] text-[#0E261E] sm:text-4xl">
                    {metric.value}
                  </dt>
                  <dd className="mt-1.5 max-w-[20ch] text-sm font-medium leading-[1.5] text-[#4A5550]">
                    {metric.label}
                  </dd>
                </ScrollReveal>
              ))}
            </dl>
          </div>
        </section>

        {/* SECTION 4: Balanced 2-Column Editorial Service List (Zero Redundant Subtitle, Zero Curved-Border Artifact) */}
        <section
          id="cakupan-layanan"
          className="mx-auto max-w-6xl bg-white px-5 py-12 sm:px-8 sm:py-16 lg:px-10"
        >
          <ScrollReveal>
            <h2 className="max-w-[26ch] font-display text-2xl font-bold leading-[1.2] tracking-[-0.015em] text-[#18201D] sm:text-3xl">
              Pilih Masalah yang Ingin Dilaporkan
            </h2>
          </ScrollReveal>

          <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
            {/* Column 1: Infrastruktur & Fasilitas Umum */}
            <ScrollReveal delayMs={40}>
              <div className="flex items-baseline justify-between border-b-2 border-[#0E261E] pb-3.5">
                <h3 className="font-display text-xl font-bold text-[#0E261E]">
                  Infrastruktur &amp; Fasilitas Umum
                </h3>
                <span className="text-sm font-medium text-[#4A5550]">
                  Dinas PUTR &amp; Dishub
                </span>
              </div>

              <ul className="divide-y divide-[#DCE4DF] border-b border-[#DCE4DF]">
                {infraCategories.map((cat) => {
                  const Icon = getCategoryIcon(cat.icon);
                  const desc =
                    CATEGORY_SHORT_COPY[cat.slug] ??
                    cat.description ??
                    "Laporkan kerusakan fasilitas umum di lingkungan Anda.";

                  return (
                    <li key={cat.id} className="w-full max-w-none py-1.5">
                      <Link
                        href={reportCtaHref}
                        className="squircle-md group -mx-3 flex min-h-[84px] items-center justify-between gap-4 px-3 py-3.5 transition-colors duration-200 ease-out hover:bg-[#F4F7F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]"
                      >
                        <div className="flex items-center gap-4">
                          <span className="squircle-sm flex h-11 w-11 shrink-0 items-center justify-center bg-[#E7EFEA] text-[#14362B] transition-colors duration-200 ease-out group-hover:bg-[#1B614B] group-hover:text-white">
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <div>
                            <h4 className="font-display text-lg font-bold leading-[1.3] text-[#18201D] transition-colors duration-200 ease-out group-hover:text-[#1B614B]">
                              {cat.name}
                            </h4>
                            <p className="mt-0.5 text-base leading-[1.5] text-[#4A5550]">
                              {desc}
                            </p>
                          </div>
                        </div>

                        <span
                          aria-hidden="true"
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#4A5550] transition-[background-color,color,transform] duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:bg-[#1B614B] group-hover:text-white"
                        >
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </ScrollReveal>

            {/* Column 2: Kesehatan & Sanitasi Lingkungan */}
            <ScrollReveal delayMs={140}>
              <div className="flex items-baseline justify-between border-b-2 border-[#0E261E] pb-3.5">
                <h3 className="font-display text-xl font-bold text-[#0E261E]">
                  Kesehatan &amp; Sanitasi Lingkungan
                </h3>
                <span className="text-sm font-medium text-[#4A5550]">
                  Dinkes, Puskesmas &amp; DLH
                </span>
              </div>

              <ul className="divide-y divide-[#DCE4DF] border-b border-[#DCE4DF]">
                {healthCategories.map((cat) => {
                  const Icon = getCategoryIcon(cat.icon);
                  const desc =
                    CATEGORY_SHORT_COPY[cat.slug] ??
                    cat.description ??
                    "Laporkan masalah kesehatan dan sanitasi lingkungan Anda.";

                  return (
                    <li key={cat.id} className="w-full max-w-none py-1.5">
                      <Link
                        href={reportCtaHref}
                        className="squircle-md group -mx-3 flex min-h-[84px] items-center justify-between gap-4 px-3 py-3.5 transition-colors duration-200 ease-out hover:bg-[#F4F7F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]"
                      >
                        <div className="flex items-center gap-4">
                          <span className="squircle-sm flex h-11 w-11 shrink-0 items-center justify-center bg-[#E7EFEA] text-[#14362B] transition-colors duration-200 ease-out group-hover:bg-[#1B614B] group-hover:text-white">
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <div>
                            <h4 className="font-display text-lg font-bold leading-[1.3] text-[#18201D] transition-colors duration-200 ease-out group-hover:text-[#1B614B]">
                              {cat.name}
                            </h4>
                            <p className="mt-0.5 text-base leading-[1.5] text-[#4A5550]">
                              {desc}
                            </p>
                          </div>
                        </div>

                        <span
                          aria-hidden="true"
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#4A5550] transition-[background-color,color,transform] duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:bg-[#1B614B] group-hover:text-white"
                        >
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </ScrollReveal>
          </div>
        </section>

        {/* SECTION 5: Dark Rounded Process Container Aligned Pixel-Exact with Navbar + Subtle Cirebon Topographic SVG Motif */}
        <section
          id="alur-penanganan"
          className="mx-auto max-w-6xl px-5 py-4 sm:px-8 lg:px-10"
        >
          <ScrollReveal>
            <div className="squircle-xl relative overflow-hidden bg-[#0E261E] px-6 py-14 text-white sm:px-12 sm:py-16 lg:px-14 lg:py-20">
            {/* Subtle Mount Ciremai / Cirebon Topographic Contour SVG Pattern */}
            <svg
              aria-hidden="true"
              viewBox="0 0 800 420"
              fill="none"
              preserveAspectRatio="xMaxYMid slice"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-40"
            >
              <path
                d="M420 -40C470 70 560 95 650 75C740 55 810 110 850 180"
                stroke="#2A5244"
                strokeWidth="1.25"
              />
              <path
                d="M360 -40C430 110 545 145 655 120C765 95 820 155 860 235"
                stroke="#2A5244"
                strokeWidth="1.25"
              />
              <path
                d="M300 -40C385 150 530 200 660 170C785 140 835 205 875 290"
                stroke="#2A5244"
                strokeWidth="1.25"
              />
              <path
                d="M240 -40C340 190 515 255 665 220C805 188 850 260 890 355"
                stroke="#2A5244"
                strokeWidth="1.25"
              />
              <path
                d="M175 -40C295 235 500 315 675 275C825 240 865 320 905 425"
                stroke="#2A5244"
                strokeWidth="1.25"
              />
              <path
                d="M105 -40C250 280 485 375 685 330C845 295 880 385 920 480"
                stroke="#2A5244"
                strokeWidth="1.25"
              />
            </svg>

            <div className="relative">
              <h2 className="max-w-[24ch] font-display text-2xl font-bold leading-[1.2] tracking-[-0.015em] text-white sm:text-3xl">
                Cara Kerja Pelaporan Warga
              </h2>

              <ol className="relative mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
                {PROCESS_STEPS.map((item, idx) => {
                  const StepIcon = item.icon;
                  return (
                    <li key={item.number}>
                      <ScrollReveal
                        delayMs={idx * 80}
                        className="border-t border-[#2A5244] pt-6"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="squircle-sm inline-flex h-11 w-11 shrink-0 items-center justify-center bg-[#1B614B] text-white">
                            <StepIcon className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <span className="font-display text-3xl font-bold tracking-tight text-[#45856B]">
                            {item.number}
                          </span>
                        </div>

                        <h3 className="mt-6 font-display text-xl font-bold leading-[1.3] text-white">
                          {item.title}
                        </h3>
                        <p className="mt-2 max-w-[26ch] text-base leading-[1.6] text-[#C2CEC8]">
                          {item.description}
                        </p>
                        <p className="mt-4 font-mono text-sm font-medium text-[#8AB8A2]">
                          {item.duration}
                        </p>
                      </ScrollReveal>
                    </li>
                  );
                })}
              </ol>
              </div>
            </div>
          </ScrollReveal>
        </section>

        {/* SECTION 6: Clean Before & After Proof Cards (1-Line Heading, Zero Nested Boxes) */}
        <section
          id="tentang"
          className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10"
        >
          <ScrollReveal>
            <h2 className="font-display text-2xl font-bold leading-[1.2] tracking-[-0.015em] text-[#18201D] sm:text-3xl">
              Setiap Laporan Ditutup dengan Bukti Foto
            </h2>
          </ScrollReveal>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Case 1: Infrastructure Resolution Proof */}
            <ScrollReveal delayMs={40}>
              <article className="squircle-lg h-full border border-[#DCE4DF] bg-white p-5 sm:p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3.5">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#4A5550]">
                    <span
                      aria-hidden="true"
                      className="inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full bg-[#64748B]"
                    />
                    <span>Sebelum</span>
                  </div>
                  <div className="squircle-md aspect-[16/11] overflow-hidden bg-[#F4F7F5]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/photos/pothole-before.jpg"
                      alt="Foto jalan berlubang saat dilaporkan warga"
                      width={400}
                      height={275}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#14362B]">
                    <span
                      aria-hidden="true"
                      className="inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full bg-[#1B614B]"
                    />
                    <span>Sesudah</span>
                  </div>
                  <div className="squircle-md aspect-[16/11] overflow-hidden bg-[#F4F7F5]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/photos/road-after.webp"
                      alt="Foto jalan setelah selesai diaspal petugas"
                      width={400}
                      height={275}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-6 px-1">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-semibold text-[#1B614B]">
                    {resolvedInfraCase?.districtName ?? "Kecamatan Kedawung"}
                  </span>
                  <span className="font-mono font-medium text-[#4A5550]">
                    {resolvedInfraCase?.ticketNumber ?? "CC-20261119-0004"}
                  </span>
                </div>
                <h3 className="mt-3 max-w-[36ch] font-display text-xl font-bold leading-[1.3] text-[#18201D]">
                  {resolvedInfraCase?.title ??
                    "Pengaspalan Jalan Berlubang Koridor Tuparev"}
                </h3>
                <p className="mt-2 max-w-[48ch] text-base leading-[1.6] text-[#4A5550]">
                  Lubang jalan ditambal aspal hotmix oleh tim Dinas PUTR dan
                  kembali aman dilalui.
                </p>
              </div>
            </article>
            </ScrollReveal>

            {/* Case 2: Public Health & Sanitation Resolution Proof */}
            <ScrollReveal delayMs={140}>
              <article className="squircle-lg h-full border border-[#DCE4DF] bg-white p-5 sm:p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3.5">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#4A5550]">
                    <span
                      aria-hidden="true"
                      className="inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full bg-[#64748B]"
                    />
                    <span>Sebelum</span>
                  </div>
                  <div className="squircle-md aspect-[16/11] overflow-hidden bg-[#F4F7F5]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/photos/drainage-before.jpg"
                      alt="Foto genangan air sebelum ditangani petugas sanitasi"
                      width={400}
                      height={275}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#14362B]">
                    <span
                      aria-hidden="true"
                      className="inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full bg-[#1B614B]"
                    />
                    <span>Sesudah</span>
                  </div>
                  <div className="squircle-md aspect-[16/11] overflow-hidden bg-[#F4F7F5]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/photos/dengue-health.jpg"
                      alt="Foto petugas kesehatan melakukan penyemprotan larvasida"
                      width={400}
                      height={275}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-6 px-1">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-semibold text-[#1B614B]">
                    {resolvedHealthCase?.districtName ?? "Kecamatan Kedawung"}
                  </span>
                  <span className="font-mono font-medium text-[#4A5550]">
                    {resolvedHealthCase?.ticketNumber ?? "CC-20261119-0013"}
                  </span>
                </div>
                <h3 className="mt-3 max-w-[36ch] font-display text-xl font-bold leading-[1.3] text-[#18201D]">
                  {resolvedHealthCase?.title ??
                    "Pengendalian Sarang Nyamuk & Abatisasi Pasar Kedawung"}
                </h3>
                <p className="mt-2 max-w-[48ch] text-base leading-[1.6] text-[#4A5550]">
                  Saluran air dibersihkan dan dilakukan fogging oleh petugas
                  Puskesmas setempat.
                </p>
              </div>
            </article>
            </ScrollReveal>
          </div>
        </section>

        {/* SECTION 7: Interactive GIS Spatial Map of Kabupaten Cirebon */}
        <section
          id="peta-pantauan"
          className="border-y border-[#DCE4DF] bg-[#F4F7F5] py-16 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
            <ScrollReveal>
              <h2 className="mb-8 font-display text-2xl font-bold leading-[1.2] tracking-[-0.015em] text-[#18201D] sm:text-3xl">
                Peta Sebaran Laporan Cirebon
              </h2>
            </ScrollReveal>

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
              heightClass="h-[380px] sm:h-[460px] lg:h-[520px]"
            />
          </div>
        </section>

        {/* SECTION 8A: Clean 3-Column Editorial Bulletins (Consistent Editorial Action Link) */}
        <section
          id="buletin"
          className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10"
        >
          <ScrollReveal className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <h2 className="font-display text-2xl font-bold leading-[1.2] tracking-[-0.015em] text-[#18201D] sm:text-3xl">
              Kabar Lapangan &amp; Info Kesehatan
            </h2>
            <Link
              href="/blog"
              className="civic-link-underline-tight inline-flex shrink-0 items-center gap-1.5 text-base font-semibold text-[#1B614B] hover:text-[#144B3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]"
            >
              <span>Semua Buletin</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </ScrollReveal>

          {latestPosts.length === 0 ? (
            <div className="squircle-lg border border-dashed border-[#DCE4DF] bg-[#F4F7F5] px-7 py-14 text-center text-base text-[#4A5550]">
              Belum ada buletin resmi yang diterbitkan saat ini.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {latestPosts.map((post, idx) => (
                <ScrollReveal key={post.id} delayMs={idx * 80} className="flex">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="squircle-lg group flex w-full flex-col overflow-hidden border border-[#DCE4DF] bg-white transition-colors duration-150 hover:border-[#1B614B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B] sm:flex-row lg:flex-col"
                  >
                  <div className="aspect-[16/10] w-full shrink-0 overflow-hidden bg-[#F4F7F5] sm:aspect-auto sm:w-60 md:w-72 lg:aspect-[16/10] lg:w-full">
                    {post.coverImageUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={post.coverImageUrl}
                        alt={post.title}
                        width={600}
                        height={375}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[#4A5550]">
                        <BookOpen className="h-7 w-7" aria-hidden="true" />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="truncate text-sm font-semibold text-[#1B614B]">
                          {post.category?.name ?? "Info Resmi"}
                        </span>
                        <time className="shrink-0 text-[13px] font-medium tabular-nums text-[#4A5550]">
                          {formatDateID(post.publishedAt)}
                        </time>
                      </div>

                      <h3 className="mt-3 line-clamp-2 font-display text-xl font-bold leading-[1.35] text-[#18201D] transition-colors duration-150 group-hover:text-[#1B614B]">
                        {post.title}
                      </h3>

                      {post.excerpt && (
                        <p className="mt-2 hidden line-clamp-2 text-sm leading-[1.6] text-[#4A5550] sm:block lg:hidden">
                          {post.excerpt}
                        </p>
                      )}
                    </div>

                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#14362B] group-hover:text-[#1B614B]">
                      <span>Baca Buletin</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                  </Link>
                </ScrollReveal>
              ))}
            </div>
          )}
        </section>

        {/* SECTION 8B: Seamless White 2x2 Open Editorial FAQ (Clean 1-Line Header + Consistent Action Link) */}
        <section
          id="faq"
          className="mx-auto max-w-6xl bg-white px-5 py-10 sm:px-8 sm:py-14 lg:px-10"
        >
          <ScrollReveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <h2 className="font-display text-2xl font-bold leading-[1.2] tracking-[-0.015em] text-[#18201D] sm:text-3xl">
              Pertanyaan Umum Warga
            </h2>
            <Link
              href={reportCtaHref}
              className="civic-link-underline-tight inline-flex shrink-0 items-center gap-1.5 text-base font-semibold text-[#1B614B] hover:text-[#144B3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]"
            >
              <span>Kirim Laporan Sekarang</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </ScrollReveal>

          <dl className="mt-10 grid grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-2">
            {FAQ_ITEMS.map((faq, idx) => (
              <ScrollReveal
                key={faq.question}
                delayMs={idx * 70}
                className="border-t border-[#DCE4DF] pt-6"
              >
                <dt className="font-display text-xl font-bold leading-[1.35] text-[#18201D]">
                  {faq.question}
                </dt>
                <dd className="mt-2.5 max-w-[54ch] text-base leading-[1.65] text-[#4A5550]">
                  {faq.answer}
                </dd>
              </ScrollReveal>
            ))}
          </dl>
        </section>

        {/* SECTION 8C: Contained Deep Forest Closing CTA Banner */}
        <section className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14 lg:px-10">
          <ScrollReveal>
            <div className="squircle-xl relative overflow-hidden bg-[#0E261E] px-6 py-16 text-center text-white sm:px-14 sm:py-20">
            <svg
              aria-hidden="true"
              viewBox="0 0 1200 420"
              fill="none"
              preserveAspectRatio="xMidYMid slice"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-40"
            >
              <path
                d="M-60 320C90 250 180 120 310 90C430 62 500 130 610 110C720 90 830 15 990 45C1100 66 1180 120 1260 95"
                stroke="#2A5244"
                strokeWidth="1.25"
              />
              <path
                d="M-60 370C110 295 205 165 340 135C465 107 530 175 645 155C760 135 865 65 1020 95C1130 116 1200 168 1260 148"
                stroke="#2A5244"
                strokeWidth="1.25"
              />
              <path
                d="M-60 420C130 340 230 215 370 185C495 158 565 225 680 205C795 185 900 118 1055 148C1155 168 1215 215 1260 200"
                stroke="#2A5244"
                strokeWidth="1.25"
              />
              <path
                d="M120 440C250 355 345 265 480 245C605 226 675 285 795 265C910 246 1015 185 1165 215C1215 225 1245 245 1270 255"
                stroke="#2A5244"
                strokeWidth="1.25"
              />
            </svg>

            <div className="relative">
              <h2 className="mx-auto max-w-[22ch] font-display text-2xl font-bold leading-[1.2] tracking-[-0.015em] text-white sm:text-3xl">
                Ada Masalah di Lingkungan Anda Hari Ini?
              </h2>
              <p className="mx-auto mt-4 max-w-[44ch] text-base leading-[1.65] text-[#C2CEC8]">
                Kirim foto dan lokasi dalam hitungan menit, atau pantau sebaran
                laporan aktif di peta Cirebon.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
                <Link
                  href={reportCtaHref}
                  className="relative inline-flex min-h-[48px] w-full items-center justify-center gap-3 rounded-full bg-[#1B614B] px-12 py-1.5 font-semibold text-white transition-[background-color,transform] duration-150 ease-out hover:bg-[#144B3A] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:w-auto sm:pl-6 sm:pr-2"
                >
                  <span className="text-sm lg:text-[15px]">Buat Laporan</span>
                  <span className="absolute right-2 flex h-8 w-8 items-center justify-center rounded-full bg-[#14362B] text-white sm:static">
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </Link>

                <Link
                  href="/#peta-pantauan"
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-white px-6 text-sm font-semibold text-[#0E261E] transition-[background-color,transform] duration-150 ease-out hover:bg-[#E7EFEA] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:w-auto lg:text-[15px]"
                >
                  <span>Lihat Peta Laporan</span>
                </Link>
              </div>
            </div>
          </div>
          </ScrollReveal>
        </section>
      </main>

      {/* Seamless Pure White Editorial Municipal Footer (Reserves Space for Mobile Sticky Bar) */}
      <footer className="border-t border-[#DCE4DF] bg-white text-[#18201D]">
        <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-8 border-b border-[#DCE4DF] pb-8 md:flex-row md:items-center">
            <Link href="/" className="shrink-0">
              <CivicCareLogo theme="light" size="md" />
            </Link>

            <nav
              aria-label="Navigasi Footer"
              className="flex flex-wrap items-center gap-x-8 gap-y-2 text-base font-medium text-[#4A5550]"
            >
              <Link
                href="/#lacak-tiket"
                className="civic-link-underline inline-flex min-h-11 items-center transition-colors duration-150 hover:text-[#1B614B]"
              >
                Cek Tiket
              </Link>
              <Link
                href="/#cakupan-layanan"
                className="civic-link-underline inline-flex min-h-11 items-center transition-colors duration-150 hover:text-[#1B614B]"
              >
                Layanan
              </Link>
              <Link
                href="/#alur-penanganan"
                className="civic-link-underline inline-flex min-h-11 items-center transition-colors duration-150 hover:text-[#1B614B]"
              >
                Alur Kerja
              </Link>
              <Link
                href="/#tentang"
                className="civic-link-underline inline-flex min-h-11 items-center transition-colors duration-150 hover:text-[#1B614B]"
              >
                Bukti Foto
              </Link>
              <Link
                href="/#peta-pantauan"
                className="civic-link-underline inline-flex min-h-11 items-center transition-colors duration-150 hover:text-[#1B614B]"
              >
                Peta Cirebon
              </Link>
              <Link
                href="/#buletin"
                className="civic-link-underline inline-flex min-h-11 items-center transition-colors duration-150 hover:text-[#1B614B]"
              >
                Buletin
              </Link>
              <Link
                href="/login"
                className="civic-link-underline inline-flex min-h-11 items-center transition-colors duration-150 hover:text-[#1B614B]"
              >
                Masuk
              </Link>
            </nav>
          </div>

          <div className="mt-6 flex flex-col items-start justify-between gap-2 text-sm text-[#4A5550] sm:flex-row sm:items-center">
            <span>
              &copy; {new Date().getFullYear()} Civic Care, Pemerintah Kabupaten
              Cirebon.
            </span>
            <span>Photographs via Wikimedia Commons and Unsplash</span>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Bottom Action Bar (All-Ages Thumb Reachability on Phones < 640px) */}
      <nav
        aria-label="Aksi Cepat Seluler"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#D8D6CC] bg-white px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] sm:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-2 gap-3">
          <Link href="/#lacak-tiket" className="block">
            <Button variant="outline" size="lg" className="w-full text-sm">
              <span>Cek Tiket</span>
            </Button>
          </Link>
          <Link href={reportCtaHref} className="block">
            <Button variant="default" size="lg" className="w-full text-sm">
              <span>Buat Laporan</span>
            </Button>
          </Link>
        </div>
      </nav>
    </div>
  );
}
