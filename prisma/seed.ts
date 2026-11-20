import {
  PrismaClient,
  Role,
  CategoryDomain,
  ReportStatus,
  PriorityLevel,
  BlogStatus,
  AuditEntityType,
} from "@prisma/client";
import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";

const prisma = new PrismaClient();

function hoursAgo(hours: number): Date {
  return new Date(Date.now() - hours * 60 * 60 * 1000);
}

function hoursFrom(base: Date, hours: number): Date {
  return new Date(base.getTime() + hours * 60 * 60 * 1000);
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function generateReportSvg(
  ticketNumber: string,
  domainLabel: string,
  categoryLabel: string,
  title: string,
  accentColor: string
): string {
  const safeTitle = escapeXml(title.slice(0, 52));
  const safeMeta = escapeXml(`${domainLabel} • ${categoryLabel}`.toUpperCase());
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
  <rect width="800" height="500" fill="#fafafa" />
  <rect x="28" y="28" width="744" height="444" rx="10" fill="#ffffff" stroke="#e4e4e7" stroke-width="2" />
  <rect x="52" y="52" width="220" height="32" rx="6" fill="${accentColor}" fill-opacity="0.12" stroke="${accentColor}" stroke-width="1" />
  <text x="66" y="73" font-family="monospace" font-size="14" font-weight="bold" fill="#18181b">${ticketNumber}</text>
  <text x="52" y="122" font-family="sans-serif" font-size="12" font-weight="600" fill="#71717a">${safeMeta}</text>
  <text x="52" y="158" font-family="sans-serif" font-size="21" font-weight="bold" fill="#09090b">${safeTitle}</text>
  <rect x="52" y="192" width="696" height="204" rx="8" fill="#f4f4f5" stroke="#d4d4d8" stroke-width="1.5" stroke-dasharray="6 4" />
  <circle cx="400" cy="270" r="26" fill="${accentColor}" fill-opacity="0.16" stroke="${accentColor}" stroke-width="2" />
  <circle cx="400" cy="270" r="8" fill="${accentColor}" />
  <text x="400" y="326" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="600" fill="#3f3f46">Dokumentasi Visual Laporan Lapangan Kabupaten Cirebon</text>
  <text x="400" y="352" text-anchor="middle" font-family="monospace" font-size="12" fill="#71717a">CIVICCARE HYBRID CIVICTECH • FIELD EVIDENCE ARCHIVE</text>
  <text x="52" y="440" font-family="monospace" font-size="12" fill="#71717a">CivicCare • Portal Layanan Publik &amp; Surveilans Kabupaten Cirebon</text>
</svg>`;
}

function generateResolutionSvg(ticketNumber: string, title: string): string {
  const safeTitle = escapeXml(title.slice(0, 50));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
  <rect width="800" height="500" fill="#ecfdf5" />
  <rect x="28" y="28" width="744" height="444" rx="10" fill="#ffffff" stroke="#a7f3d0" stroke-width="2" />
  <rect x="52" y="52" width="275" height="32" rx="6" fill="#059669" fill-opacity="0.12" stroke="#059669" stroke-width="1" />
  <text x="66" y="73" font-family="monospace" font-size="14" font-weight="bold" fill="#065f46">RESOLVED • ${ticketNumber}</text>
  <text x="52" y="122" font-family="sans-serif" font-size="13" font-weight="600" fill="#047857">DOKUMENTASI PENYELESAIAN WORK ORDER LAPANGAN</text>
  <text x="52" y="158" font-family="sans-serif" font-size="21" font-weight="bold" fill="#09090b">${safeTitle}</text>
  <rect x="52" y="192" width="696" height="204" rx="8" fill="#f0fdf4" stroke="#6ee7b7" stroke-width="1.5" />
  <circle cx="400" cy="270" r="28" fill="#059669" fill-opacity="0.16" stroke="#059669" stroke-width="2.5" />
  <path d="M388 270 L396 279 L414 261" stroke="#059669" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round" />
  <text x="400" y="326" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="600" fill="#065f46">Mitigasi Infrastruktur / Pengendalian Risiko Selesai</text>
  <text x="400" y="352" text-anchor="middle" font-family="monospace" font-size="12" fill="#047857">STATUS: RESOLVED (TERMINAL VERIFIED)</text>
  <text x="52" y="440" font-family="monospace" font-size="12" fill="#047857">CivicCare Field Response • Kabupaten Cirebon</text>
</svg>`;
}

function generateBlogCoverSvg(
  index: number,
  badgeLabel: string,
  title: string,
  accentColor: string
): string {
  const safeTitle = escapeXml(title.slice(0, 56));
  const safeBadge = escapeXml(badgeLabel.toUpperCase());
  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
  <rect width="960" height="540" fill="#fafafa" />
  <rect x="32" y="32" width="896" height="476" rx="12" fill="#ffffff" stroke="#e4e4e7" stroke-width="2" />
  <rect x="64" y="64" width="320" height="34" rx="17" fill="${accentColor}" fill-opacity="0.12" stroke="${accentColor}" stroke-width="1" />
  <text x="84" y="86" font-family="sans-serif" font-size="13" font-weight="700" fill="${accentColor}">${safeBadge}</text>
  <text x="64" y="152" font-family="sans-serif" font-size="27" font-weight="700" fill="#09090b">${safeTitle}</text>
  <rect x="64" y="196" width="832" height="220" rx="10" fill="#f4f4f5" stroke="#e4e4e7" stroke-width="1.5" />
  <text x="480" y="294" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="600" fill="#27272a">Buletin Resmi Layanan Publik &amp; Surveilans Kesehatan</text>
  <text x="480" y="326" text-anchor="middle" font-family="monospace" font-size="14" fill="#71717a">CIVICCARE KABUPATEN CIREBON • BULETIN #0${index}</text>
  <text x="64" y="468" font-family="monospace" font-size="13" fill="#71717a">Pemerintah Kabupaten Cirebon • Portal Informasi Terverifikasi</text>
</svg>`;
}

interface SeedReportBlueprint {
  index: number;
  title: string;
  description: string;
  status: ReportStatus;
  priority: PriorityLevel;
  categorySlug: string;
  districtCode: string;
  latitude: number;
  longitude: number;
  addressDetail: string;
  reporterEmail: string;
  createdHoursAgo: number;
  slaTargetOffsetHours?: number;
  verifiedDelayHours?: number;
  inProgressDelayHours?: number;
  resolvedDelayHours?: number;
  rejectedDelayHours?: number;
  triageNote?: string;
  progressNote?: string;
  resolutionNote?: string;
  rejectionReason?: string;
}

const HYBRID_REPORTS: SeedReportBlueprint[] = [
  // =========================================================================
  // 9 INFRASTRUCTURE WORK ORDERS (3 categories x 3 across Kabupaten Cirebon)
  // =========================================================================
  {
    index: 1,
    title: "Jalan Berlubang Dalam di Koridor Sumber–Kedawung Dekat Simpang Tukmudal",
    description:
      "Aspal pada lajur kanan arah Sumber menuju Kedawung ambles dan berlubang sedalam 18 cm sepanjang 3 meter. Saat hujan tertutup genangan sehingga sering menyebabkan pengendara sepeda motor tergelincir.",
    status: ReportStatus.IN_PROGRESS,
    priority: PriorityLevel.CRITICAL,
    categorySlug: "jalan-jembatan-rusak",
    districtCode: "KEC-01",
    latitude: -6.7592,
    longitude: 108.4858,
    addressDetail: "Jl. Sunan Drajat, Kel. Tukmudal, Kec. Sumber",
    reporterEmail: "warga@civiccare.id",
    createdHoursAgo: 34,
    slaTargetOffsetHours: 48,
    verifiedDelayHours: 3,
    inProgressDelayHours: 8,
    triageNote:
      "Koridor akses utama menuju pusat pemerintahan Kabupaten Cirebon. Ditetapkan prioritas DARURAT dan diteruskan ke unit pemeliharaan jalan.",
    progressNote:
      "Tim lapangan telah memasang rambu pengaman, melakukan pembersihan lubang, dan memulai penambalan hotmix bertahap.",
  },
  {
    index: 2,
    title: "Enam Titik Lampu PJU Padam Total di Jalur Pantura Palimanan",
    description:
      "Deretan enam tiang lampu Penerangan Jalan Umum di ruas menuju Pasar Palimanan padam total selama lima malam berturut-turut. Kondisi sangat gelap bagi pekerja malam dan rawan kecelakaan lalu lintas.",
    status: ReportStatus.VERIFIED,
    priority: PriorityLevel.HIGH,
    categorySlug: "penerangan-jalan-umum",
    districtCode: "KEC-03",
    latitude: -6.7069,
    longitude: 108.4295,
    addressDetail: "Jl. Raya Palimanan–Weru KM 2, Kec. Palimanan",
    reporterEmail: "siti.warga@civiccare.id",
    createdHoursAgo: 26,
    slaTargetOffsetHours: 72,
    verifiedDelayHours: 5,
    triageNote:
      "Hasil pengecekan panel menunjukkan indikasi MCB trip pada gardu PJU sektor barat. Mobil tangga dijadwalkan meluncur besok pagi.",
  },
  {
    index: 3,
    title: "Saluran Drainase Tersumbat Sedimen & Sampah Rawan Banjir Arjawinangun",
    description:
      "Gorong-gorong utama di sisi timur Alun-Alun Arjawinangun tertutup sedimentasi tanah dan sampah plastik. Setiap hujan deras lebih dari 30 menit air langsung meluap hingga setinggi 40 cm ke badan jalan.",
    status: ReportStatus.SUBMITTED,
    priority: PriorityLevel.HIGH,
    categorySlug: "drainase-mitigasi-banjir",
    districtCode: "KEC-04",
    latitude: -6.6471,
    longitude: 108.4126,
    addressDetail: "Jl. Pahlawan Timur Alun-Alun, Kec. Arjawinangun",
    reporterEmail: "warga@civiccare.id",
    createdHoursAgo: 7,
  },
  {
    index: 4,
    title: "Perbaikan Pengaspalan Jalan Berlubang Koridor Tuparev Kedawung",
    description:
      "Kerusakan lapisan aspal di pertigaan kawasan komersial Jl. Tuparev menyebabkan antrean kendaraan saat jam berangkat kerja dan risiko genangan permanen di tepi jalan.",
    status: ReportStatus.RESOLVED,
    priority: PriorityLevel.HIGH,
    categorySlug: "jalan-jembatan-rusak",
    districtCode: "KEC-02",
    latitude: -6.7145,
    longitude: 108.5356,
    addressDetail: "Jl. Tuparev KM 3, Desa Sutawinangun, Kec. Kedawung",
    reporterEmail: "warga@civiccare.id",
    createdHoursAgo: 150,
    slaTargetOffsetHours: 96,
    verifiedDelayHours: 6,
    inProgressDelayHours: 18,
    resolvedDelayHours: 64,
    triageNote:
      "Terverifikasi kerusakan konstruksi aspal kategori berat pada jalur padat Kedawung.",
    progressNote:
      "Alat pemadat dan material aspal hotmix dikerahkan pada malam hari agar tidak mengganggu arus lalu lintas.",
    resolutionNote:
      "Pengaspalan ulang sepanjang 25 meter dan pemadatan bahu jalan selesai 100%. Arus lalu lintas kembali aman dan lancar.",
  },
  {
    index: 5,
    title: "Lampu PJU Berkedip & Kabel Terjuntai di Akses Pasar Sindanglaut",
    description:
      "Satu tiang PJU di dekat pintu selatan Pasar Sindanglaut berkedip keras dan sebagian kabel sambungannya tampak kendur menjuntai ke arah trotoar pejalan kaki.",
    status: ReportStatus.RESOLVED,
    priority: PriorityLevel.MEDIUM,
    categorySlug: "penerangan-jalan-umum",
    districtCode: "KEC-05",
    latitude: -6.8261,
    longitude: 108.6248,
    addressDetail: "Jl. Raya Sindanglaut Selatan, Kec. Lemahabang",
    reporterEmail: "siti.warga@civiccare.id",
    createdHoursAgo: 120,
    slaTargetOffsetHours: 72,
    verifiedDelayHours: 5,
    inProgressDelayHours: 14,
    resolvedDelayHours: 48,
    triageNote:
      "Diterima sebagai work order keselamatan kelistrikan jalan umum.",
    progressNote:
      "Tim teknisi PJU menurunkan armada skylift untuk mengganti ballast LED dan merapikan jalur kabel udara.",
    resolutionNote:
      "Lampu LED 90W baru terpasang dan kabel telah diisolasi serta dikencangkan kembali sesuai standar keselamatan.",
  },
  {
    index: 6,
    title: "Normalisasi Saluran Drainase Tersumbat Perumahan Kedawung Asri",
    description:
      "Bibir saluran pembuangan di persimpangan gang utama retak dan dipenuhi rumput liar serta lumpur tebal sehingga air hujan tidak mengalir menuju sungai pembuangan.",
    status: ReportStatus.IN_PROGRESS,
    priority: PriorityLevel.MEDIUM,
    categorySlug: "drainase-mitigasi-banjir",
    districtCode: "KEC-02",
    latitude: -6.7104,
    longitude: 108.5289,
    addressDetail: "Jl. Kedawung Asri Blok C, Kec. Kedawung",
    reporterEmail: "siti.warga@civiccare.id",
    createdHoursAgo: 52,
    slaTargetOffsetHours: 96,
    verifiedDelayHours: 6,
    inProgressDelayHours: 20,
    triageNote:
      "Dikonfirmasi sedimentasi setebal 40 cm; berpotensi memicu banjir lokal dan genangan nyamuk.",
    progressNote:
      "Regu pengerukan drainase sedang mengangkat sedimen dan memperbaiki dinding pasangan batu saluran.",
  },
  {
    index: 7,
    title: "Retakan Dinding Penahan Jembatan Penghubung Desa Lemahabang Kulon",
    description:
      "Bagian abutment jembatan kecil penghubung antar desa mengalami retak memanjang dan erosi ringan pada sisi sungai setelah debit air meningkat minggu lalu.",
    status: ReportStatus.VERIFIED,
    priority: PriorityLevel.CRITICAL,
    categorySlug: "jalan-jembatan-rusak",
    districtCode: "KEC-05",
    latitude: -6.8318,
    longitude: 108.6309,
    addressDetail: "Jembatan Kali Cimanis, Lemahabang Kulon, Kec. Lemahabang",
    reporterEmail: "warga@civiccare.id",
    createdHoursAgo: 22,
    slaTargetOffsetHours: 48,
    verifiedDelayHours: 4,
    triageNote:
      "Inspeksi struktur darurat menyimpulkan perlu pembatasan tonase sementara dan pemasangan bronjong pengaman.",
  },
  {
    index: 8,
    title: "Usulan Pemasangan Lampu Hias Pribadi di Halaman Rumah Warga",
    description:
      "Memohon bantuan pemasangan lampu sorot di halaman pekarangan pribadi rumah kami agar lebih terang saat acara keluarga akhir pekan.",
    status: ReportStatus.REJECTED,
    priority: PriorityLevel.LOW,
    categorySlug: "penerangan-jalan-umum",
    districtCode: "KEC-01",
    latitude: -6.7648,
    longitude: 108.4776,
    addressDetail: "Perumahan Sumber Indah Blok F, Kec. Sumber",
    reporterEmail: "siti.warga@civiccare.id",
    createdHoursAgo: 78,
    rejectedDelayHours: 9,
    rejectionReason:
      "Permohonan berada di area properti pribadi, bukan fasilitas Penerangan Jalan Umum (PJU) milik pemerintah daerah Kabupaten Cirebon.",
  },
  {
    index: 9,
    title: "Penutup Grill Saluran Drainase Hilang di Depan RSUD Arjawinangun",
    description:
      "Dua buah kisi-kisi besi penutup bak kontrol drainase di jalur pedestrian depan RSUD Arjawinangun hilang sehingga menyisakan lubang terbuka yang membahayakan pejalan kaki.",
    status: ReportStatus.SUBMITTED,
    priority: PriorityLevel.MEDIUM,
    categorySlug: "drainase-mitigasi-banjir",
    districtCode: "KEC-04",
    latitude: -6.6438,
    longitude: 108.4065,
    addressDetail: "Jl. By Pass Palimanan–Jakarta, Kec. Arjawinangun",
    reporterEmail: "warga@civiccare.id",
    createdHoursAgo: 4,
  },

  // =========================================================================
  // 9 HEALTH & ENVIRONMENTAL SANITATION SURVEILLANCE REPORTS
  // =========================================================================
  {
    index: 10,
    title: "Klaster 4 Kasus Indikasi DBD & Genangan Potensial di RW 05 Sumber",
    description:
      "Dalam 7 hari terakhir tercatat empat warga di satu RT mengalami demam tinggi mendadak dan trombosit menurun. Ditemukan banyak wadah penampungan air terbuka serta selokan tergenang jentik Aedes aegypti di lahan kosong.",
    status: ReportStatus.IN_PROGRESS,
    priority: PriorityLevel.CRITICAL,
    categorySlug: "surveilans-dbd-vektor",
    districtCode: "KEC-01",
    latitude: -6.7639,
    longitude: 108.4832,
    addressDetail: "Jl. Pangeran Cakrabuana RW 05, Kel. Sumber, Kec. Sumber",
    reporterEmail: "warga@civiccare.id",
    createdHoursAgo: 28,
    slaTargetOffsetHours: 36,
    verifiedDelayHours: 2,
    inProgressDelayHours: 6,
    triageNote:
      "Hasil penyelidikan epidemiologi (PE) menemukan Angka Bebas Jentik di bawah 75%. Ditetapkan prioritas DARURAT untuk fogging fokus & abatisasi.",
    progressNote:
      "Tim surveilans dan kader jumantik sedang melaksanakan PSN 3M Plus, distribusi bubuk larvasida, serta fogging radius 200 meter.",
  },
  {
    index: 11,
    title: "Keluhan ISPA & Paparan Debu Industri di Koridor Palimanan Timur",
    description:
      "Warga sekitar jalur angkutan galian mengeluhkan peningkatan batuk, sesak napas ringan pada anak-anak, serta kepulan debu pekat pada pagi dan sore hari.",
    status: ReportStatus.VERIFIED,
    priority: PriorityLevel.HIGH,
    categorySlug: "ispa-kualitas-udara",
    districtCode: "KEC-03",
    latitude: -6.7109,
    longitude: 108.4235,
    addressDetail: "Desa Palimanan Timur RT 04/02, Kec. Palimanan",
    reporterEmail: "siti.warga@civiccare.id",
    createdHoursAgo: 30,
    slaTargetOffsetHours: 72,
    verifiedDelayHours: 6,
    triageNote:
      "Terverifikasi peningkatan kunjungan keluhan ISPA di Puskesmas Palimanan. Dijadwalkan pengukuran partikulat udara & distribusi masker.",
  },
  {
    index: 12,
    title: "Pencemaran Saluran Air & Tumpukan Limbah Rumah Tangga Lemahabang",
    description:
      "Saluran irigasi kecil di belakang permukiman warga menghitam dan berbau menyengat akibat pembuangan limbah domestik serta tumpukan sampah organik, menimbulkan keluhan diare pada warga sekitar.",
    status: ReportStatus.IN_PROGRESS,
    priority: PriorityLevel.HIGH,
    categorySlug: "sanitasi-air-limbah",
    districtCode: "KEC-05",
    latitude: -6.8242,
    longitude: 108.6291,
    addressDetail: "Dusun Krajan RT 03/01, Desa Lemahabang, Kec. Lemahabang",
    reporterEmail: "warga@civiccare.id",
    createdHoursAgo: 44,
    slaTargetOffsetHours: 72,
    verifiedDelayHours: 4,
    inProgressDelayHours: 12,
    triageNote:
      "Terverifikasi potensi pencemaran sumber air sumur dangkal warga. Tim sanitasi lingkungan dan DLH berkoordinasi di lokasi.",
    progressNote:
      "Pengambilan sampel air bersih selesai, pengangkutan timbunan limbah sedang berjalan disertai edukasi perebusan air minum.",
  },
  {
    index: 13,
    title: "Pengendalian Sarang Nyamuk & Abatisasi Area Pasar Kedawung",
    description:
      "Ditemukan genangan air hujan di penampungan ban bekas dan selokan belakang pasar yang menjadi sarang jentik nyamuk di permukiman padat Kedawung.",
    status: ReportStatus.RESOLVED,
    priority: PriorityLevel.HIGH,
    categorySlug: "surveilans-dbd-vektor",
    districtCode: "KEC-02",
    latitude: -6.7158,
    longitude: 108.5305,
    addressDetail: "Kawasan Pasar Tradisional Kedawung, Kec. Kedawung",
    reporterEmail: "warga@civiccare.id",
    createdHoursAgo: 135,
    slaTargetOffsetHours: 72,
    verifiedDelayHours: 5,
    inProgressDelayHours: 15,
    resolvedDelayHours: 52,
    triageNote:
      "Titik risiko tinggi penularan DBD di area publik padat pengunjung.",
    progressNote:
      "Tim gabungan Puskesmas Kedawung melakukan pengurasan genangan, penaburan larvasida, dan kerja bakti bersama pengelola pasar.",
    resolutionNote:
      "Seluruh titik genangan jentik telah dibersihkan, larvasida ditaburkan pada 18 bak air, dan pemeriksaan ulang menunjukkan bebas jentik.",
  },
  {
    index: 14,
    title: "Asap Pembakaran Sampah Terbuka Dekat Sekolah Dasar Arjawinangun",
    description:
      "Pembakaran tumpukan sampah plastik di lahan kosong sebelah barat sekolah menghasilkan asap pekat setiap sore dan mengganggu pernapasan siswa serta warga sekitar.",
    status: ReportStatus.RESOLVED,
    priority: PriorityLevel.MEDIUM,
    categorySlug: "ispa-kualitas-udara",
    districtCode: "KEC-04",
    latitude: -6.6484,
    longitude: 108.4041,
    addressDetail: "Jl. Ki Hajar Dewantara, Desa Jungjang, Kec. Arjawinangun",
    reporterEmail: "siti.warga@civiccare.id",
    createdHoursAgo: 180,
    slaTargetOffsetHours: 48,
    verifiedDelayHours: 6,
    inProgressDelayHours: 24,
    resolvedDelayHours: 66,
    triageNote:
      "Berpotensi memicu iritasi saluran napas anak sekolah; ditugaskan koordinasi penertiban pembakaran terbuka.",
    progressNote:
      "Petugas bersama aparat desa melakukan pemadaman bara sampah dan sosialisasi larangan pembakaran sampah terbuka.",
    resolutionNote:
      "Lokasi lahan telah dibersihkan, pengangkutan sampah dialihkan ke TPS resmi desa, dan kualitas udara kembali normal.",
  },
  {
    index: 15,
    title: "Kekeruhan Air Sumur & Inspeksi Sanitasi Pasca Hujan Sumber",
    description:
      "Air sumur gali di beberapa rumah warga Kelurahan Babakan berubah keruh kecokelatan setelah saluran pembuangan meluap sehingga dikhawatirkan memicu penyakit kulit dan diare.",
    status: ReportStatus.RESOLVED,
    priority: PriorityLevel.MEDIUM,
    categorySlug: "sanitasi-air-limbah",
    districtCode: "KEC-01",
    latitude: -6.7662,
    longitude: 108.4789,
    addressDetail: "Kel. Babakan RW 02, Kec. Sumber",
    reporterEmail: "warga@civiccare.id",
    createdHoursAgo: 110,
    slaTargetOffsetHours: 72,
    verifiedDelayHours: 4,
    inProgressDelayHours: 14,
    resolvedDelayHours: 46,
    triageNote:
      "Laporan sanitasi air bersih terverifikasi; tim sanitarian Puskesmas Sumber segera melakukan inspeksi.",
    progressNote:
      "Dilakukan uji cepat pH & kekeruhan air, pembagian kaporit sanitasi, serta penyuluhan PHBS kepada 24 kepala keluarga.",
    resolutionNote:
      "Klorinasi sumur dan perbaikan bibir saluran resapan selesai dilaksanakan; hasil uji ulang kualitas air memenuhi baku mutu.",
  },
  {
    index: 16,
    title: "Genangan Air & Jentik Nyamuk di Bekas Lahan Proyek Palimanan",
    description:
      "Galian konstruksi terbengkalai di dekat permukiman Palimanan Barat menampung air hujan dan dipenuhi jentik nyamuk sejak dua pekan lalu.",
    status: ReportStatus.SUBMITTED,
    priority: PriorityLevel.MEDIUM,
    categorySlug: "surveilans-dbd-vektor",
    districtCode: "KEC-03",
    latitude: -6.7053,
    longitude: 108.4214,
    addressDetail: "Jl. Raya Palimanan Barat RT 02/03, Kec. Palimanan",
    reporterEmail: "siti.warga@civiccare.id",
    createdHoursAgo: 10,
  },
  {
    index: 17,
    title: "Tumpukan Sampah Organik & Bau Menyengat di Tepi Kali Kedawung",
    description:
      "Sampah rumah tangga menumpuk di bantaran kali kecil dekat jembatan gang sehingga mengundang lalat dalam jumlah banyak dan mengganggu sanitasi warga.",
    status: ReportStatus.SUBMITTED,
    priority: PriorityLevel.LOW,
    categorySlug: "sanitasi-air-limbah",
    districtCode: "KEC-02",
    latitude: -6.7116,
    longitude: 108.5368,
    addressDetail: "Desa Kedawung RW 04, Kec. Kedawung",
    reporterEmail: "warga@civiccare.id",
    createdHoursAgo: 3,
  },
  {
    index: 18,
    title: "Laporan Duplikat Keluhan Debu Koridor Palimanan Timur",
    description:
      "Melaporkan kembali kondisi debu jalan di sekitar Palimanan Timur yang sebelumnya sudah dilaporkan tetangga pada hari yang sama.",
    status: ReportStatus.REJECTED,
    priority: PriorityLevel.LOW,
    categorySlug: "ispa-kualitas-udara",
    districtCode: "KEC-03",
    latitude: -6.7112,
    longitude: 108.4239,
    addressDetail: "Desa Palimanan Timur RT 04/02, Kec. Palimanan",
    reporterEmail: "warga@civiccare.id",
    createdHoursAgo: 24,
    rejectedDelayHours: 4,
    rejectionReason:
      "Laporan merupakan duplikat lokasi dan kejadian yang telah terverifikasi pada tiket CC-20261119-0011. Penanganan tetap dilanjutkan pada tiket utama.",
  },
];

function ensureSampleImages(
  categoryLookup: Map<string, { name: string; domain: CategoryDomain }>
) {
  const reportsDir = path.join(process.cwd(), "public", "uploads", "reports");
  const resolutionsDir = path.join(
    process.cwd(),
    "public",
    "uploads",
    "resolutions"
  );
  const blogDir = path.join(process.cwd(), "public", "uploads", "blog");

  fs.mkdirSync(reportsDir, { recursive: true });
  fs.mkdirSync(resolutionsDir, { recursive: true });
  fs.mkdirSync(blogDir, { recursive: true });

  for (const r of HYBRID_REPORTS) {
    const ticketNo = `CC-20261119-${String(r.index).padStart(4, "0")}`;
    const catMeta = categoryLookup.get(r.categorySlug);
    const isInfra = catMeta?.domain === CategoryDomain.INFRASTRUCTURE;
    const domainLabel = isInfra ? "Infrastruktur Publik" : "Kesehatan & Sanitasi";
    const accent = isInfra ? "#475569" : "#0f766e";

    fs.writeFileSync(
      path.join(reportsDir, `sample-${r.index}.svg`),
      generateReportSvg(
        ticketNo,
        domainLabel,
        catMeta?.name ?? r.categorySlug,
        r.title,
        accent
      ),
      "utf-8"
    );

    if (r.status === ReportStatus.RESOLVED) {
      fs.writeFileSync(
        path.join(resolutionsDir, `resolved-${r.index}.svg`),
        generateResolutionSvg(ticketNo, r.title),
        "utf-8"
      );
    }
  }

  const blogCovers = [
    {
      index: 1,
      badge: "Peringatan Dini • DBD & Vektor",
      title: "Peringatan Dini DBD & Jadwal Fogging Kecamatan Sumber",
      color: "#dc2626",
    },
    {
      index: 2,
      badge: "Kesehatan & Sanitasi • Lemahabang",
      title: "Edukasi Sanitasi Air Bersih Pasca Hujan di Lemahabang",
      color: "#0f766e",
    },
    {
      index: 3,
      badge: "Infrastruktur Publik • Kedawung",
      title: "Progres Mitigasi Drainase & Perbaikan Jalan Koridor Kedawung",
      color: "#334155",
    },
    {
      index: 4,
      badge: "Keamanan Web & Privasi Warga",
      title: "Panduan Keamanan Pelaporan Publik di Portal CivicCare",
      color: "#0284c7",
    },
    {
      index: 5,
      badge: "Draf Evaluasi • Arjawinangun",
      title: "Draf Evaluasi PJU & Surveilans Lingkungan Arjawinangun",
      color: "#d97706",
    },
  ];

  for (const c of blogCovers) {
    fs.writeFileSync(
      path.join(blogDir, `cover-${c.index}.svg`),
      generateBlogCoverSvg(c.index, c.badge, c.title, c.color),
      "utf-8"
    );
  }
}

async function main() {
  console.log("🌱 Memulai seeding Hybrid CivicTech CivicCare (Kabupaten Cirebon)...");

  // 1. Clean existing tables child-to-parent (idempotent)
  await prisma.auditLog.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.report.deleteMany();
  await prisma.category.deleteMany();
  await prisma.district.deleteMany();
  await prisma.user.deleteMany();
  console.log("🧹 Seluruh tabel dibersihkan secara idempotent.");

  // 2. Seed 4 Demo Accounts (Password: Password123!)
  const passwordHash = await bcrypt.hash("Password123!", 10);

  const warga = await prisma.user.create({
    data: {
      name: "Budi Santoso (Warga)",
      email: "warga@civiccare.id",
      passwordHash,
      role: Role.WARGA,
      phone: "0812-2401-1001",
    },
  });

  const siti = await prisma.user.create({
    data: {
      name: "Siti Aminah",
      email: "siti.warga@civiccare.id",
      passwordHash,
      role: Role.WARGA,
      phone: "0813-2401-1002",
    },
  });

  const petugas = await prisma.user.create({
    data: {
      name: "Andi Pratama (Petugas Lapangan)",
      email: "petugas@civiccare.id",
      passwordHash,
      role: Role.PETUGAS,
      phone: "0811-2401-2001",
    },
  });

  const admin = await prisma.user.create({
    data: {
      name: "Rina Wijaya (Admin Command Center Kab. Cirebon)",
      email: "admin@civiccare.id",
      passwordHash,
      role: Role.ADMIN,
      phone: "0811-2401-3001",
    },
  });

  const userByEmail = new Map([
    [warga.email, warga],
    [siti.email, siti],
    [petugas.email, petugas],
    [admin.email, admin],
  ]);
  console.log("👤 4 akun demo (WARGA, PETUGAS, ADMIN) berhasil dibuat.");

  // 3. Seed 6 Hybrid Master Categories (3 INFRASTRUCTURE + 3 HEALTH_SANITATION)
  const categorySpecs = [
    {
      name: "Jalan & Jembatan Rusak",
      slug: "jalan-jembatan-rusak",
      domain: CategoryDomain.INFRASTRUCTURE,
      icon: "Construction",
      description:
        "Laporan jalan berlubang, aspal ambles, kerusakan trotoar, serta retakan struktur jembatan penghubung antar kecamatan.",
    },
    {
      name: "Penerangan Jalan Umum (PJU)",
      slug: "penerangan-jalan-umum",
      domain: CategoryDomain.INFRASTRUCTURE,
      icon: "Lightbulb",
      description:
        "Gangguan lampu penerangan jalan umum padam, tiang miring, atau jaringan kabel PJU yang membahayakan pengguna jalan.",
    },
    {
      name: "Drainase & Mitigasi Banjir",
      slug: "drainase-mitigasi-banjir",
      domain: CategoryDomain.INFRASTRUCTURE,
      icon: "CloudRain",
      description:
        "Saluran air tersumbat sedimentasi, gorong-gorong rusak, penutup drainase hilang, dan titik rawan genangan banjir.",
    },
    {
      name: "Surveilans DBD & Vektor Penyakit",
      slug: "surveilans-dbd-vektor",
      domain: CategoryDomain.HEALTH_SANITATION,
      icon: "Bug",
      description:
        "Pelaporan klaster indikasi Demam Berdarah (DBD), sarang jentik nyamuk Aedes aegypti, dan kebutuhan PSN/fogging fokus.",
    },
    {
      name: "ISPA & Kualitas Udara",
      slug: "ispa-kualitas-udara",
      domain: CategoryDomain.HEALTH_SANITATION,
      icon: "Wind",
      description:
        "Keluhan Infeksi Saluran Pernapasan Akut (ISPA), paparan debu industri, dan asap pembakaran terbuka di area permukiman.",
    },
    {
      name: "Sanitasi Air & Limbah Lingkungan",
      slug: "sanitasi-air-limbah",
      domain: CategoryDomain.HEALTH_SANITATION,
      icon: "Droplets",
      description:
        "Pencemaran sumber air bersih, kekeruhan air sumur warga, risiko diare, dan timbunan limbah domestik lingkungan.",
    },
  ];

  const categoryBySlug = new Map<
    string,
    { id: string; name: string; domain: CategoryDomain }
  >();
  for (const spec of categorySpecs) {
    const created = await prisma.category.create({ data: spec });
    categoryBySlug.set(created.slug, {
      id: created.id,
      name: created.name,
      domain: created.domain,
    });
  }
  console.log(
    "🏷️ 6 Kategori Hybrid (3 INFRASTRUCTURE + 3 HEALTH_SANITATION) berhasil dibuat."
  );

  // Generate matching local SVG evidence & cover assets
  ensureSampleImages(categoryBySlug);
  console.log(
    "✅ Aset SVG placeholder dibuat di public/uploads/{reports,resolutions,blog}/"
  );

  // 4. Seed 5 Representative Priority Sub-Districts in Kabupaten Cirebon
  const districtSpecs = [
    {
      name: "Kecamatan Sumber",
      code: "KEC-01",
      centerLat: -6.7623,
      centerLng: 108.481,
    },
    {
      name: "Kecamatan Kedawung",
      code: "KEC-02",
      centerLat: -6.7128,
      centerLng: 108.5322,
    },
    {
      name: "Kecamatan Palimanan",
      code: "KEC-03",
      centerLat: -6.7082,
      centerLng: 108.4267,
    },
    {
      name: "Kecamatan Arjawinangun",
      code: "KEC-04",
      centerLat: -6.6458,
      centerLng: 108.4092,
    },
    {
      name: "Kecamatan Lemahabang",
      code: "KEC-05",
      centerLat: -6.8275,
      centerLng: 108.6275,
    },
  ];

  const districtByCode = new Map<string, string>();
  for (const dist of districtSpecs) {
    const created = await prisma.district.create({ data: dist });
    districtByCode.set(created.code, created.id);
  }
  console.log("📍 5 Kecamatan Prioritas Kabupaten Cirebon berhasil dibuat.");

  // 5. Seed 18 Hybrid Reports + Chronological AuditLogs
  let reportAuditCount = 0;

  for (const r of HYBRID_REPORTS) {
    const ticketNumber = `CC-20261119-${String(r.index).padStart(4, "0")}`;
    const reporter = userByEmail.get(r.reporterEmail) ?? warga;
    const category = categoryBySlug.get(r.categorySlug);
    const districtId = districtByCode.get(r.districtCode);

    if (!category || !districtId) {
      throw new Error(`Missing seed reference for report #${r.index}`);
    }

    const createdAt = hoursAgo(r.createdHoursAgo);
    const verifiedAt =
      r.verifiedDelayHours !== undefined
        ? hoursFrom(createdAt, r.verifiedDelayHours)
        : null;
    const inProgressAt =
      r.inProgressDelayHours !== undefined
        ? hoursFrom(createdAt, r.inProgressDelayHours)
        : null;
    const resolvedAt =
      r.resolvedDelayHours !== undefined
        ? hoursFrom(createdAt, r.resolvedDelayHours)
        : null;
    const rejectedAt =
      r.rejectedDelayHours !== undefined
        ? hoursFrom(createdAt, r.rejectedDelayHours)
        : null;
    const targetDate =
      r.slaTargetOffsetHours !== undefined
        ? hoursFrom(createdAt, r.slaTargetOffsetHours)
        : null;

    const assignedOfficerId =
      r.status === ReportStatus.SUBMITTED ? null : petugas.id;

    const report = await prisma.report.create({
      data: {
        ticketNumber,
        title: r.title,
        description: r.description,
        status: r.status,
        priority: r.priority,
        targetDate,
        latitude: r.latitude,
        longitude: r.longitude,
        addressDetail: r.addressDetail,
        evidenceImageUrl: `/uploads/reports/sample-${r.index}.svg`,
        resolutionImageUrl:
          r.status === ReportStatus.RESOLVED
            ? `/uploads/resolutions/resolved-${r.index}.svg`
            : null,
        resolutionNote: r.resolutionNote ?? null,
        rejectionReason: r.rejectionReason ?? null,
        reporterId: reporter.id,
        assignedOfficerId,
        categoryId: category.id,
        districtId,
        verifiedAt,
        inProgressAt,
        resolvedAt,
        rejectedAt,
        createdAt,
      },
    });

    // AuditLog 1: TICKET_CREATED
    await prisma.auditLog.create({
      data: {
        entityType: AuditEntityType.REPORT,
        reportId: report.id,
        actorId: reporter.id,
        action: "TICKET_CREATED",
        previousState: null,
        newState: ReportStatus.SUBMITTED,
        note: `Laporan baru (${ticketNumber}) dikirimkan warga untuk kategori ${category.name}.`,
        createdAt,
      },
    });
    reportAuditCount += 1;

    if (verifiedAt) {
      await prisma.auditLog.create({
        data: {
          entityType: AuditEntityType.REPORT,
          reportId: report.id,
          actorId: petugas.id,
          action: "STATUS_TRANSITION",
          previousState: ReportStatus.SUBMITTED,
          newState: ReportStatus.VERIFIED,
          note:
            r.triageNote ??
            `Laporan terverifikasi dengan prioritas ${r.priority} dan target SLA ditetapkan.`,
          createdAt: verifiedAt,
        },
      });
      reportAuditCount += 1;
    }

    if (inProgressAt) {
      await prisma.auditLog.create({
        data: {
          entityType: AuditEntityType.REPORT,
          reportId: report.id,
          actorId: petugas.id,
          action: "STATUS_TRANSITION",
          previousState: ReportStatus.VERIFIED,
          newState: ReportStatus.IN_PROGRESS,
          note:
            r.progressNote ??
            "Tim lapangan telah diberangkatkan ke titik koordinat untuk tindakan penanganan.",
          createdAt: inProgressAt,
        },
      });
      reportAuditCount += 1;
    }

    if (resolvedAt) {
      await prisma.auditLog.create({
        data: {
          entityType: AuditEntityType.REPORT,
          reportId: report.id,
          actorId: petugas.id,
          action: "STATUS_TRANSITION",
          previousState: ReportStatus.IN_PROGRESS,
          newState: ReportStatus.RESOLVED,
          note:
            r.resolutionNote ??
            "Penanganan lapangan selesai dengan bukti foto dokumentasi terverifikasi.",
          createdAt: resolvedAt,
        },
      });
      reportAuditCount += 1;
    }

    if (rejectedAt) {
      await prisma.auditLog.create({
        data: {
          entityType: AuditEntityType.REPORT,
          reportId: report.id,
          actorId: petugas.id,
          action: "STATUS_TRANSITION",
          previousState: ReportStatus.SUBMITTED,
          newState: ReportStatus.REJECTED,
          note: r.rejectionReason ?? "Laporan ditolak setelah verifikasi awal.",
          createdAt: rejectedAt,
        },
      });
      reportAuditCount += 1;
    }
  }

  console.log(
    `📊 18 proyek hybrid (9 INFRASTRUCTURE + 9 HEALTH_SANITATION) & ${reportAuditCount} AuditLog laporan berhasil dibuat.`
  );

  // 6. Seed 5 Official Bulletins (4 PUBLISHED + 1 DRAFT)
  const blogSpecs = [
    {
      index: 1,
      title: "Peringatan Dini DBD & Jadwal Fogging Kecamatan Sumber",
      slug: "peringatan-dini-dbd-jadwal-fogging-sumber",
      categorySlug: "surveilans-dbd-vektor",
      status: BlogStatus.PUBLISHED,
      publishedHoursAgo: 16,
      excerpt:
        "Menindaklanjuti peningkatan temuan jentik dan klaster demam berdarah di Kecamatan Sumber, Pemerintah Kabupaten Cirebon menjadwalkan PSN 3M Plus dan fogging fokus secara bertahap.",
      content: `## Situasi Surveilans DBD di Kecamatan Sumber

Berdasarkan pemetaan spasial laporan warga di **CivicCare Kabupaten Cirebon**, tercatat peningkatan kasus suspek Demam Berdarah Dengue (DBD) pada koridor permukiman padat di Kecamatan Sumber pasca curah hujan tinggi.

### Langkah Pencegahan 3M Plus yang Wajib Dilakukan
- **Menguras** bak mandi, tandon air, dan wadah penampungan minimal 1 kali seminggu.
- **Menutup** rapat tempat penyimpanan air bersih agar tidak menjadi sarang nyamuk *Aedes aegypti*.
- **Mendaur ulang** barang bekas (kaleng, ban, botol) yang berpotensi menampung air hujan.
- **Plus:** Gunakan kelambu, lotion anti nyamuk, serta taburkan bubuk larvasida pada penampungan air yang sulit dikuras.

> **Jadwal Fogging Fokus:** Tim Surveilans dan Puskesmas Sumber akan melaksanakan pengasapan (fogging) pada radius 200 meter dari titik klaster terverifikasi mulai pukul 06.30 WIB.

### Laporkan Titik Genangan & Sarang Jentik
Warga dapat melaporkan lokasi genangan potensial atau klaster demam melalui menu **Buat Laporan** di portal CivicCare agar segera ditindaklanjuti dengan prioritas tinggi.`,
    },
    {
      index: 2,
      title: "Edukasi Sanitasi Air Bersih Pasca Hujan di Lemahabang",
      slug: "edukasi-sanitasi-air-bersih-lemahabang",
      categorySlug: "sanitasi-air-limbah",
      status: BlogStatus.PUBLISHED,
      publishedHoursAgo: 42,
      excerpt:
        "Panduan praktis menjaga kebersihan sumur warga, pengolahan air minum aman, dan pencegahan diare bagi masyarakat wilayah timur Kabupaten Cirebon pasca hujan deras.",
      content: `## Menjaga Kualitas Air Bersih di Musim Penghujan

Luapan drainase dan genangan di beberapa titik Kecamatan Lemahabang berpotensi menurunkan kualitas air sumur dangkal dan memicu gangguan pencernaan seperti diare akut.

### Rekomendasi Sanitasi Rumah Tangga
1. **Rebus air minum hingga mendidih sempurna** minimal 1–3 menit sebelum dikonsumsi.
2. **Periksa kondisi fisik air** (warna, bau, dan kekeruhan). Hindari pemakaian langsung untuk memasak apabila air sumur tampak keruh kecokelatan.
3. **Pastikan jarak septic tank dan sumur** minimal 10 meter serta tutup rapat bibir sumur dari limpasan air hujan.
4. **Cuci tangan pakai sabun (CTPS)** sebelum makan, menyiapkan makanan, dan setelah menggunakan jamban.

> Apabila ditemukan pencemaran saluran lingkungan atau keluhan diare berkelompok di RT/RW Anda, segera kirimkan titik lokasi dan foto melalui portal **CivicCare**.`,
    },
    {
      index: 3,
      title: "Progres Mitigasi Drainase & Perbaikan Jalan Koridor Kedawung",
      slug: "progres-mitigasi-drainase-perbaikan-jalan-kedawung",
      categorySlug: "drainase-mitigasi-banjir",
      status: BlogStatus.PUBLISHED,
      publishedHoursAgo: 68,
      excerpt:
        "Laporan transparansi penyelesaian work order pengaspalan koridor Tuparev serta normalisasi saluran drainase rawan genangan di Kecamatan Kedawung.",
      content: `## Transparansi Penanganan Infrastruktur Koridor Kedawung

Melalui konsolidasi tiket pengaduan warga pada sistem **CivicCare Kabupaten Cirebon**, tim lapangan gabungan telah menyelesaikan beberapa work order prioritas pada koridor padat **Kecamatan Kedawung**.

### Ringkasan Capaian Pekan Ini
- **Pengaspalan Ulang Jl. Tuparev KM 3 (RESOLVED):** Penambalan hotmix sepanjang 25 meter selesai tepat waktu sesuai target SLA.
- **Normalisasi Drainase Kedawung Asri (IN_PROGRESS):** Pengangkatan sedimen lumpur dan perbaikan dinding saluran sedang berjalan untuk mencegah banjir lokal sekaligus memutus sarang nyamuk.
- **Koordinasi Lintas Bidang:** Laporan drainase tersumbat kini langsung disinkronkan antara tim pekerjaan umum dan tim sanitasi lingkungan.

### Pantau Progres Secara Transparan
Seluruh warga dapat memantau status *work order* beserta dokumentasi foto sebelum dan sesudah perbaikan secara terbuka melalui **Peta Pantauan Publik** di beranda CivicCare.`,
    },
    {
      index: 4,
      title: "Panduan Keamanan Pelaporan Publik di Portal CivicCare",
      slug: "panduan-keamanan-pelaporan-publik-civiccare",
      categorySlug: null,
      status: BlogStatus.PUBLISHED,
      publishedHoursAgo: 96,
      excerpt:
        "Penjelasan arsitektur keamanan web CivicCare: perlindungan privasi pelapor di peta publik, validasi unggahan foto <= 2MB, kontrol akses RBAC, dan buku besar audit permanen.",
      content: `## Komitmen Keamanan & Privasi Data Warga Kabupaten Cirebon

CivicCare dirancang dengan standar keamanan aplikasi web (**OWASP Top 10**) untuk menjamin setiap laporan infrastruktur maupun surveilans kesehatan masyarakat diproses secara aman, akurat, dan bertanggung jawab.

### 4 Lapisan Perlindungan Utama CivicCare
1. **Privasi Peta Publik (PII Redaction):** Peta pantauan publik hanya menampilkan titik laporan yang sudah terverifikasi, sedang ditangani, atau selesai—tanpa pernah menampilkan nama, email, ataupun nomor telepon pelapor.
2. **Kontrol Akses Berlapis (RBAC & Anti-IDOR):** Pemisahan ketat antara peran *Warga*, *Petugas Lapangan*, dan *Admin* ditegakkan di Edge Middleware maupun Server Action.
3. **Validasi Unggahan Foto (maks. 2MB):** Setiap foto bukti diperiksa tipe MIME, *magic bytes* biner, batas ukuran maksimal 2MB, serta diberi nama acak UUID.
4. **Buku Besar Audit Permanen (*Immutable Audit Trail*):** Seluruh perubahan status tiket dan publikasi buletin tercatat secara atomik dan bersifat *read-only*.

> **Catatan Privasi:** Hindari mengunggah dokumen identitas pribadi seperti KTP/NIK atau rekam medis pasien pada foto laporan lapangan.`,
    },
    {
      index: 5,
      title: "Draf Evaluasi Infrastruktur PJU & Surveilans Lingkungan Arjawinangun",
      slug: "draf-evaluasi-pju-surveilans-arjawinangun",
      categorySlug: "penerangan-jalan-umum",
      status: BlogStatus.DRAFT,
      publishedHoursAgo: null,
      excerpt:
        "Draf internal evaluasi triwulan perbaikan penerangan jalan umum, drainase depan RSUD, dan kualitas udara di Kecamatan Arjawinangun (belum diterbitkan ke publik).",
      content: `## Draf Evaluasi Internal Kecamatan Arjawinangun

Dokumen ini berstatus **DRAFT** dan digunakan sebagai bahan verifikasi internal Admin Command Center Kabupaten Cirebon sebelum diterbitkan ke portal publik.

### Poin Evaluasi Sementara
- Verifikasi kebutuhan penggantian penutup grill drainase di koridor depan RSUD Arjawinangun.
- Rekapitulasi penertiban pembakaran sampah terbuka di sekitar sekolah dasar Desa Jungjang.
- Penjadwalan inspeksi jaringan PJU ruas utama Arjawinangun–Palimanan.`,
    },
  ];

  let blogAuditCount = 0;

  for (const b of blogSpecs) {
    const categoryId = b.categorySlug
      ? (categoryBySlug.get(b.categorySlug)?.id ?? null)
      : null;
    const createdAt = hoursAgo((b.publishedHoursAgo ?? 12) + 4);
    const publishedAt =
      b.status === BlogStatus.PUBLISHED && b.publishedHoursAgo !== null
        ? hoursAgo(b.publishedHoursAgo)
        : null;

    const post = await prisma.blogPost.create({
      data: {
        title: b.title,
        slug: b.slug,
        excerpt: b.excerpt,
        content: b.content,
        coverImageUrl: `/uploads/blog/cover-${b.index}.svg`,
        status: b.status,
        categoryId,
        authorId: admin.id,
        publishedAt,
        createdAt,
      },
    });

    await prisma.auditLog.create({
      data: {
        entityType: AuditEntityType.BLOG_POST,
        blogPostId: post.id,
        actorId: admin.id,
        action: "BLOG_CREATED",
        previousState: null,
        newState: BlogStatus.DRAFT,
        note: `Draf buletin resmi "${b.title}" dibuat oleh Admin Command Center.`,
        createdAt,
      },
    });
    blogAuditCount += 1;

    if (b.status === BlogStatus.PUBLISHED && publishedAt) {
      await prisma.auditLog.create({
        data: {
          entityType: AuditEntityType.BLOG_POST,
          blogPostId: post.id,
          actorId: admin.id,
          action: "BLOG_PUBLISHED",
          previousState: BlogStatus.DRAFT,
          newState: BlogStatus.PUBLISHED,
          note: `Buletin resmi "${b.title}" diterbitkan ke portal publik (/blog/${b.slug}).`,
          createdAt: publishedAt,
        },
      });
      blogAuditCount += 1;
    }
  }

  console.log(
    `📰 5 buletin resmi hybrid (4 PUBLISHED, 1 DRAFT) & ${blogAuditCount} AuditLog blog berhasil dibuat.`
  );
  console.log("🎉 Seeding Hybrid CivicTech CivicCare Kabupaten Cirebon selesai!");
}

main()
  .catch((err) => {
    console.error("❌ Gagal menjalankan database seeder:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
