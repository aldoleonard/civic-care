import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowUpRight,
  BookOpen,
  Bug,
  CloudRain,
  Construction,
  Droplets,
  GitBranch,
  Lightbulb,
  Lock,
  PhoneCall,
  ScrollText,
  ShieldCheck,
  Wind,
} from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { CivicCareLogo } from "@/components/layout/civiccare-logo";
import {
  TicketLookupStrip,
  type PublicLookupTicket,
} from "@/components/landing/ticket-lookup-strip";
import { SpatialMapWrapper } from "@/components/maps/spatial-map-wrapper";
import type { SpatialMapRecord } from "@/components/maps/spatial-surveillance-map";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title:
    "Civic Care Kabupaten Cirebon | Lapor Infrastruktur & Kesehatan Lingkungan",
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
    value: "6",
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
  "jalan-jembatan-rusak": "Jalan berlubang, aspal ambles, atau jembatan retak.",
  "penerangan-jalan-umum": "Lampu jalan mati total, berkedip, atau kabel menjuntai.",
  "drainase-mitigasi-banjir": "Selokan mampet, gorong-gorong penuh, atau genangan banjir.",
  "surveilans-dbd-vektor": "Temuan kasus DBD, sarang jentik, dan permintaan fogging.",
  "ispa-kualitas-udara": "Asap bakar sampah liar dekat permukiman atau sekolah.",
  "sanitasi-air-limbah": "Air sumur keruh, bau limbah menyengat, atau sampah kali.",
};

const PROCESS_STEPS = [
  {
    number: "01",
    title: "Kirim Foto & Titik",
    description: "Unggah foto masalah dan pilih kecamatan pada peta.",
  },
  {
    number: "02",
    title: "Verifikasi Petugas",
    description: "Laporan diperiksa dan batas hari kerja dikunci.",
  },
  {
    number: "03",
    title: "Tindakan Lapangan",
    description: "Tim dinas atau puskesmas langsung turun menangani.",
  },
  {
    number: "04",
    title: "Foto Bukti Selesai",
    description: "Tiket ditutup setelah foto hasil perbaikan diunggah.",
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
    <div className="min-h-screen bg-[#F5F4EE] pb-24 text-[#18201D] sm:pb-0">
      {/* SECTION 1: Sticky Top Navigation Bar */}
      <PublicNavbar user={user} />

      <main id="konten-utama">
        {/* SECTION 2: Full-Width Edge-to-Edge Editorial Hero + Integrated Ticket Search (Opens Modal) */}
        <section className="relative w-full overflow-hidden bg-[#0E261E] py-16 text-white sm:py-24 lg:py-28">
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

          <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-base font-medium leading-[1.65] text-[#C2CEC8]">
                Pemerintah Kabupaten Cirebon
              </p>

              <h1 className="mt-3 max-w-[17ch] font-display text-4xl font-bold leading-[1.15] tracking-[-0.02em] text-white sm:text-5xl lg:text-[58px]">
                Lapor Masalah Jalan hingga Kesehatan Lingkungan.
              </h1>

              <p className="mt-5 max-w-[44ch] text-lg leading-[1.65] text-[#E8ECE9]">
                Kirim foto jalan rusak, lampu padam, banjir, atau sarang nyamuk
                DBD di kecamatan Anda.
              </p>

              <div className="mt-8 flex flex-col items-stretch gap-3.5 sm:flex-row sm:items-center">
                <Link
                  href={reportCtaHref}
                  className="inline-flex min-h-[54px] items-center justify-between gap-4 rounded-full bg-[#1B614B] py-2 pl-7 pr-2 font-semibold text-white transition-[background-color,transform] duration-150 ease-out hover:bg-[#144B3A] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:justify-center"
                >
                  <span className="text-base">Buat Laporan</span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white">
                    <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
                  </span>
                </Link>

                <Link href="/login" className="w-full sm:w-auto">
                  <Button
                    variant="outlineDark"
                    size="lg"
                    className="min-h-[54px] w-full px-8 text-base sm:w-auto"
                  >
                    <span>Akun Demo</span>
                  </Button>
                </Link>
              </div>
            </div>

            {/* Integrated Ticket Lookup Search Bar Inside Hero (Opens Modal on Submit) */}
            <div className="mt-12 border-t border-white/15 pt-8">
              <TicketLookupStrip tickets={lookupTickets} />
            </div>
          </div>
        </section>

        {/* SECTION 3: Clean 4-Column Big Numeral Stat Strip */}
        <section
          aria-label="Ringkasan Standar Layanan"
          className="border-b border-[#D8D6CC] bg-white py-12 sm:py-14"
        >
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
            <dl className="grid grid-cols-2 gap-y-8 sm:grid-cols-4 sm:divide-x sm:divide-[#D8D6CC]">
              {KEY_METRICS.map((metric, idx) => (
                <div
                  key={metric.label}
                  className={idx === 0 ? "sm:pr-6" : "sm:px-8"}
                >
                  <dt className="font-display text-4xl font-bold tracking-[-0.02em] text-[#0E261E] sm:text-5xl">
                    {metric.value}
                  </dt>
                  <dd className="mt-2 max-w-[20ch] text-sm font-medium leading-[1.5] text-[#4A5550] sm:text-base">
                    {metric.label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* SECTION 4: 3x2 Clean Service Grid with Consistent Civic Green Palette */}
        <section
          id="cakupan-layanan"
          className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
        >
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <h2 className="max-w-[22ch] font-display text-3xl font-bold leading-[1.2] tracking-[-0.015em] text-[#18201D] sm:text-4xl">
              Pilih Masalah yang Ingin Dilaporkan
            </h2>
            <p className="max-w-[42ch] text-base leading-[1.65] text-[#4A5550]">
              Tekan kartu masalah di bawah ini untuk langsung mengirim laporan
              ke dinas atau puskesmas terkait.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat, index) => {
              const Icon = getCategoryIcon(cat.icon);
              const desc =
                CATEGORY_SHORT_COPY[cat.slug] ??
                cat.description ??
                "Laporkan masalah fasilitas umum atau kesehatan lingkungan.";
              const isFeatured = index === 0;
              const domainLabel =
                cat.domain === "INFRASTRUCTURE"
                  ? "Infrastruktur"
                  : "Kesehatan";

              return (
                <Link
                  key={cat.id}
                  href={reportCtaHref}
                  className={
                    isFeatured
                      ? "squircle-lg civic-card-hover group flex flex-col justify-between bg-[#0E261E] p-7 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]"
                      : "squircle-lg civic-card-hover group flex flex-col justify-between border border-[#D8D6CC]/80 bg-white p-7 text-[#18201D] hover:border-[#1B614B]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]"
                  }
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={
                          isFeatured
                            ? "squircle-sm flex h-12 w-12 items-center justify-center bg-[#1B614B] text-white"
                            : "squircle-sm flex h-12 w-12 items-center justify-center bg-[#E7EFEA] text-[#14362B] transition-colors group-hover:bg-[#1B614B] group-hover:text-white"
                        }
                      >
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </span>

                      <span
                        className={
                          isFeatured
                            ? "rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-[#E8ECE9]"
                            : "rounded-full bg-[#F5F4EE] px-3 py-1 text-xs font-medium text-[#4A5550]"
                        }
                      >
                        {domainLabel}
                      </span>
                    </div>

                    <h3
                      className={
                        isFeatured
                          ? "mt-6 font-display text-xl font-bold leading-[1.3] text-white"
                          : "mt-6 font-display text-xl font-bold leading-[1.3] text-[#18201D] group-hover:text-[#1B614B]"
                      }
                    >
                      {cat.name}
                    </h3>

                    <p
                      className={
                        isFeatured
                          ? "mt-2 max-w-[34ch] text-base leading-[1.6] text-[#C2CEC8]"
                          : "mt-2 max-w-[34ch] text-base leading-[1.6] text-[#4A5550]"
                      }
                    >
                      {desc}
                    </p>
                  </div>

                  <div className="mt-7 flex items-center justify-between">
                    <span
                      className={
                        isFeatured
                          ? "text-sm font-medium text-[#C2CEC8]"
                          : "text-sm font-medium text-[#4A5550]"
                      }
                    >
                      {cat._count.reports} laporan aktif
                    </span>

                    <span
                      aria-hidden="true"
                      className={
                        isFeatured
                          ? "flex h-9 w-9 items-center justify-center rounded-full bg-[#1B614B] text-white transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          : "flex h-9 w-9 items-center justify-center rounded-full bg-[#E7EFEA] text-[#14362B] transition-colors group-hover:bg-[#1B614B] group-hover:text-white"
                      }
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* SECTION 5: Dark Rounded Process Container (Consistent Deep Forest + Civic Emerald) */}
        <section
          id="alur-penanganan"
          className="px-3 py-4 sm:px-6 lg:px-8"
        >
          <div className="squircle-xl mx-auto max-w-[1320px] bg-[#0E261E] px-6 py-14 text-white sm:px-12 sm:py-20 lg:px-16">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <h2 className="max-w-[20ch] font-display text-3xl font-bold leading-[1.2] tracking-[-0.015em] text-white sm:text-4xl">
                Cara Kerja Pelaporan Warga
              </h2>
              <p className="max-w-[40ch] text-base leading-[1.65] text-[#C2CEC8]">
                Empat tahap transparan dari kirim foto hingga bukti perbaikan
                terbit di peta.
              </p>
            </div>

            <ol className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {PROCESS_STEPS.map((item) => (
                <li
                  key={item.number}
                  className="border-t border-white/15 pt-6"
                >
                  <span className="squircle-sm inline-flex h-10 w-10 items-center justify-center bg-[#1B614B] font-mono text-sm font-bold text-white">
                    {item.number}
                  </span>
                  <h3 className="mt-5 font-display text-xl font-bold leading-[1.3] text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 max-w-[28ch] text-base leading-[1.6] text-[#C2CEC8]">
                    {item.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* SECTION 6: Clean Before & After Proof Cards (Zero Nested Boxes) */}
        <section
          id="tentang"
          className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
        >
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <h2 className="max-w-[24ch] font-display text-3xl font-bold leading-[1.2] tracking-[-0.015em] text-[#18201D] sm:text-4xl">
              Setiap Laporan Ditutup dengan Bukti Foto
            </h2>
            <p className="max-w-[42ch] text-base leading-[1.65] text-[#4A5550]">
              Tiket hanya dapat selesai setelah petugas mengunggah foto kondisi
              akhir di lokasi.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Case 1: Infrastructure Resolution Proof */}
            <article className="squircle-lg border border-[#D8D6CC]/80 bg-white p-5 sm:p-6">
              <div className="grid grid-cols-2 gap-3">
                <div className="squircle-md relative aspect-[16/11] overflow-hidden bg-[#F5F4EE]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/photos/pothole-before.jpg"
                    alt="Foto jalan berlubang saat dilaporkan warga"
                    width={400}
                    height={275}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#0E261E]/85 px-2.5 py-0.5 text-xs font-semibold text-white">
                    Sebelum
                  </span>
                </div>

                <div className="squircle-md relative aspect-[16/11] overflow-hidden bg-[#F5F4EE]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/photos/road-after.webp"
                    alt="Foto jalan setelah selesai diaspal petugas"
                    width={400}
                    height={275}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#1B614B] px-2.5 py-0.5 text-xs font-semibold text-white">
                    Sesudah
                  </span>
                </div>
              </div>

              <div className="mt-5 space-y-1.5 px-1">
                <p className="font-mono text-sm font-medium text-[#4A5550]">
                  {resolvedInfraCase?.districtName ?? "Kecamatan Kedawung"} ·{" "}
                  {resolvedInfraCase?.ticketNumber ?? "CC-20261119-0004"}
                </p>
                <h3 className="max-w-[36ch] font-display text-xl font-bold leading-[1.3] text-[#18201D]">
                  {resolvedInfraCase?.title ??
                    "Pengaspalan Jalan Berlubang Koridor Tuparev"}
                </h3>
                <p className="max-w-[48ch] text-base leading-[1.6] text-[#4A5550]">
                  Lubang jalan ditambal aspal hotmix oleh tim Dinas PUTR dan
                  kembali aman dilalui.
                </p>
              </div>
            </article>

            {/* Case 2: Public Health & Sanitation Resolution Proof */}
            <article className="squircle-lg border border-[#D8D6CC]/80 bg-white p-5 sm:p-6">
              <div className="grid grid-cols-2 gap-3">
                <div className="squircle-md relative aspect-[16/11] overflow-hidden bg-[#F5F4EE]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/photos/drainage-before.jpg"
                    alt="Foto genangan air sebelum ditangani petugas sanitasi"
                    width={400}
                    height={275}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#0E261E]/85 px-2.5 py-0.5 text-xs font-semibold text-white">
                    Sebelum
                  </span>
                </div>

                <div className="squircle-md relative aspect-[16/11] overflow-hidden bg-[#F5F4EE]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/photos/dengue-health.jpg"
                    alt="Foto petugas kesehatan melakukan penyemprotan larvasida"
                    width={400}
                    height={275}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#1B614B] px-2.5 py-0.5 text-xs font-semibold text-white">
                    Sesudah
                  </span>
                </div>
              </div>

              <div className="mt-5 space-y-1.5 px-1">
                <p className="font-mono text-sm font-medium text-[#4A5550]">
                  {resolvedHealthCase?.districtName ?? "Kecamatan Kedawung"} ·{" "}
                  {resolvedHealthCase?.ticketNumber ?? "CC-20261119-0013"}
                </p>
                <h3 className="max-w-[36ch] font-display text-xl font-bold leading-[1.3] text-[#18201D]">
                  {resolvedHealthCase?.title ??
                    "Pengendalian Sarang Nyamuk & Abatisasi Pasar Kedawung"}
                </h3>
                <p className="max-w-[48ch] text-base leading-[1.6] text-[#4A5550]">
                  Saluran air dibersihkan dan dilakukan fogging oleh petugas
                  Puskesmas setempat.
                </p>
              </div>
            </article>
          </div>
        </section>

        {/* SECTION 7: Interactive GIS Spatial Map of Kabupaten Cirebon */}
        <section
          id="peta-pantauan"
          className="border-y border-[#D8D6CC] bg-white py-16 sm:py-24"
        >
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <h2 className="max-w-[24ch] font-display text-3xl font-bold leading-[1.2] tracking-[-0.015em] text-[#18201D] sm:text-4xl">
                Peta Sebaran Laporan Cirebon
              </h2>
              <p className="max-w-[44ch] text-base leading-[1.65] text-[#4A5550]">
                Tekan pin berwarna pada peta untuk melihat detail dan foto
                kondisi tiap kecamatan.
              </p>
            </div>

            <div className="squircle-lg border border-[#D8D6CC] bg-[#F5F4EE] p-4 sm:p-6">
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
          </div>
        </section>

        {/* SECTION 8: Concise Bulletins + Hairline Split FAQ + Closing CTA */}
        <section className="mx-auto max-w-[1280px] space-y-20 px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          {/* 8A: Clean 3-Column Editorial Bulletins (Photo + Meta + Title Only) */}
          <div>
            <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <h2 className="max-w-[22ch] font-display text-3xl font-bold leading-[1.2] tracking-[-0.015em] text-[#18201D] sm:text-4xl">
                Kabar Lapangan &amp; Info Kesehatan
              </h2>
              <Link href="/blog" className="shrink-0">
                <Button variant="outline" size="lg">
                  <span>Semua Buletin</span>
                </Button>
              </Link>
            </div>

            {latestPosts.length === 0 ? (
              <div className="squircle-lg border border-dashed border-[#D8D6CC] bg-white px-7 py-14 text-center text-base text-[#4A5550]">
                Belum ada buletin resmi yang diterbitkan saat ini.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {latestPosts.map((post) => (
                  <Link
                    key={post.id}
                    href={`/blog/${post.slug}`}
                    className="squircle-lg civic-card-hover group flex flex-col overflow-hidden border border-[#D8D6CC]/80 bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#ECEAE2]">
                      {post.coverImageUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={post.coverImageUrl}
                          alt={post.title}
                          width={600}
                          height={375}
                          loading="lazy"
                          className="civic-img-zoom h-full w-full object-cover transition-transform duration-500 ease-out"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[#4A5550]">
                          <BookOpen className="h-7 w-7" aria-hidden="true" />
                        </div>
                      )}
                    </div>

                    <div className="p-6">
                      <p className="text-sm font-medium text-[#4A5550]">
                        {post.category?.name ?? "Info Resmi"} ·{" "}
                        <time className="font-mono tabular-nums">
                          {formatDateID(post.publishedAt)}
                        </time>
                      </p>

                      <h3 className="mt-2 line-clamp-2 font-display text-xl font-bold leading-[1.35] text-[#18201D] group-hover:text-[#1B614B]">
                        {post.title}
                      </h3>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* 8B: Split 2-Column Hairline FAQ (Zero Boxes) */}
          <div
            id="faq"
            className="grid grid-cols-1 gap-10 border-t border-[#D8D6CC] pt-16 lg:grid-cols-12 lg:gap-12"
          >
            <div className="space-y-4 lg:col-span-4">
              <h2 className="max-w-[16ch] font-display text-3xl font-bold leading-[1.2] tracking-[-0.015em] text-[#18201D] sm:text-4xl">
                Pertanyaan Umum Warga
              </h2>
              <p className="max-w-[34ch] text-base leading-[1.65] text-[#4A5550]">
                Jawaban singkat mengenai privasi pelapor dan proses penanganan.
              </p>
              <div className="flex items-center gap-3 pt-2 text-sm text-[#4A5550]">
                <span className="squircle-sm flex h-10 w-10 shrink-0 items-center justify-center bg-[#E7EFEA] text-[#14362B]">
                  <PhoneCall className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-semibold text-[#18201D]">
                    Posko Cirebon 24 Jam
                  </p>
                  <p>Senin s.d. Minggu</p>
                </div>
              </div>
            </div>

            <div className="divide-y divide-[#D8D6CC] border-y border-[#D8D6CC] lg:col-span-8">
              {FAQ_ITEMS.map((faq) => (
                <div key={faq.question} className="py-6 first:pt-5 last:pb-5">
                  <h3 className="font-display text-lg font-bold leading-[1.35] text-[#18201D] sm:text-xl">
                    {faq.question}
                  </h3>
                  <p className="mt-2 max-w-[58ch] text-base leading-[1.65] text-[#4A5550]">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 8C: Contained Deep Forest Closing CTA Banner */}
          <div className="squircle-xl bg-[#0E261E] px-6 py-14 text-center text-white sm:px-14 sm:py-16">
            <h2 className="mx-auto max-w-[20ch] font-display text-3xl font-bold leading-[1.2] tracking-[-0.015em] text-white sm:text-4xl">
              Ada Masalah di Lingkungan Anda Hari Ini?
            </h2>
            <p className="mx-auto mt-3.5 max-w-[44ch] text-base leading-[1.65] text-[#C2CEC8]">
              Kirim foto dan lokasi dalam hitungan menit, atau coba akun demo
              Warga, Petugas, dan Admin.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
              <Link
                href={reportCtaHref}
                className="inline-flex min-h-[54px] w-full items-center justify-between gap-4 rounded-full bg-[#1B614B] py-2 pl-7 pr-2 font-semibold text-white transition-[background-color,transform] duration-150 ease-out hover:bg-[#144B3A] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:w-auto sm:justify-center"
              >
                <span className="text-base">Buat Laporan</span>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white">
                  <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
                </span>
              </Link>

              <Link href="/login" className="w-full sm:w-auto">
                <Button
                  variant="outlineDark"
                  size="lg"
                  className="min-h-[54px] w-full px-8 text-base sm:w-auto"
                >
                  <span>Akun Demo</span>
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Authoritative Deep Forest Municipal Footer */}
      <footer className="border-t border-[#2A5244] bg-[#0D241C] text-white">
        <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 border-b border-[#2A5244] pb-12 md:grid-cols-12">
            <div className="space-y-4 md:col-span-5">
              <CivicCareLogo theme="dark" size="md" showSubtitle />
              <p className="max-w-[36ch] text-base leading-[1.65] text-[#C2CEC8]">
                Portal Pengaduan Infrastruktur Publik dan Surveilans Kesehatan
                Lingkungan Pemerintah Kabupaten Cirebon.
              </p>
            </div>

            <div className="space-y-3 md:col-span-3">
              <h2 className="font-display text-base font-bold leading-[1.35] text-white">
                Menu Utama
              </h2>
              <ul className="space-y-2.5 text-base leading-[1.65] text-[#C2CEC8]">
                <li>
                  <Link href="/#lacak-tiket" className="hover:text-white">
                    Cek Tiket
                  </Link>
                </li>
                <li>
                  <Link href="/#cakupan-layanan" className="hover:text-white">
                    Layanan
                  </Link>
                </li>
                <li>
                  <Link href="/#alur-penanganan" className="hover:text-white">
                    Alur Kerja
                  </Link>
                </li>
                <li>
                  <Link href="/#tentang" className="hover:text-white">
                    Bukti Foto
                  </Link>
                </li>
                <li>
                  <Link href="/#peta-pantauan" className="hover:text-white">
                    Peta Cirebon
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="hover:text-white">
                    Buletin
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3 md:col-span-4">
              <h2 className="font-display text-base font-bold leading-[1.35] text-white">
                Standar Layanan
              </h2>
              <ul className="space-y-3 text-base leading-[1.65] text-[#C2CEC8]">
                <li className="flex items-center gap-2.5">
                  <Lock
                    className="h-4 w-4 shrink-0 text-[#C2CEC8]"
                    aria-hidden="true"
                  />
                  <span>Identitas Pelapor Dilindungi</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <GitBranch
                    className="h-4 w-4 shrink-0 text-[#C2CEC8]"
                    aria-hidden="true"
                  />
                  <span>Target Waktu Penyelesaian Jelas</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <ScrollText
                    className="h-4 w-4 shrink-0 text-[#C2CEC8]"
                    aria-hidden="true"
                  />
                  <span>Wajib Foto Bukti Sebelum &amp; Sesudah</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-3 text-sm leading-[1.65] text-[#C2CEC8] sm:flex-row sm:items-center">
            <span>
              &copy; {new Date().getFullYear()} Civic Care Kabupaten Cirebon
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
