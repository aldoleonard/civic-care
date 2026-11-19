import { PrismaClient, Role, ReportStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";

const prisma = new PrismaClient();

function hoursAgo(hours: number): Date {
  return new Date(Date.now() - hours * 60 * 60 * 1000);
}

function generateReportSvg(
  ticketNumber: string,
  categoryLabel: string,
  title: string,
  accentColor: string
): string {
  const safeTitle = title
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .slice(0, 52);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f172a" />
      <stop offset="100%" stop-color="#1e293b" />
    </linearGradient>
  </defs>
  <rect width="800" height="500" fill="url(#bg)" />
  <rect x="32" y="32" width="736" height="436" rx="16" fill="#1e293b" stroke="${accentColor}" stroke-width="2" stroke-opacity="0.6" />
  <rect x="56" y="56" width="220" height="34" rx="6" fill="${accentColor}" fill-opacity="0.2" stroke="${accentColor}" stroke-width="1" />
  <text x="72" y="79" font-family="monospace" font-size="15" font-weight="bold" fill="#f8fafc">${ticketNumber}</text>
  <text x="56" y="136" font-family="sans-serif" font-size="16" font-weight="600" fill="#94a3b8">BUKTI LAPORAN WARGA • ${categoryLabel.toUpperCase()}</text>
  <text x="56" y="176" font-family="sans-serif" font-size="24" font-weight="bold" fill="#f8fafc">${safeTitle}</text>
  <g transform="translate(56, 215)">
    <rect width="688" height="190" rx="10" fill="#0f172a" stroke="#334155" stroke-width="1.5" stroke-dasharray="6 4" />
    <circle cx="344" cy="76" r="28" fill="${accentColor}" fill-opacity="0.2" stroke="${accentColor}" stroke-width="2" />
    <path d="M334 76 L342 84 L356 68" stroke="#f8fafc" stroke-width="3" fill="none" stroke-linecap="round" />
    <text x="344" y="132" text-anchor="middle" font-family="sans-serif" font-size="15" fill="#cbd5e1">Dokumentasi Visual Geospasial Terverifikasi Sistem CivicCare</text>
    <text x="344" y="156" text-anchor="middle" font-family="monospace" font-size="13" fill="#64748b">VERIFIED FIELD EVIDENCE ARCHIVE</text>
  </g>
  <text x="56" y="442" font-family="monospace" font-size="13" fill="#64748b">CivicCare Spatial Public Service Platform</text>
</svg>`;
}

function generateResolutionSvg(
  ticketNumber: string,
  title: string
): string {
  const safeTitle = title
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .slice(0, 50);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
  <defs>
    <linearGradient id="resBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#064e3b" />
      <stop offset="100%" stop-color="#0f172a" />
    </linearGradient>
  </defs>
  <rect width="800" height="500" fill="url(#resBg)" />
  <rect x="32" y="32" width="736" height="436" rx="16" fill="#0f172a" fill-opacity="0.75" stroke="#10b981" stroke-width="2" />
  <rect x="56" y="56" width="290" height="34" rx="6" fill="#10b981" fill-opacity="0.2" stroke="#10b981" stroke-width="1" />
  <text x="72" y="79" font-family="monospace" font-size="15" font-weight="bold" fill="#ecfdf5">RESOLVED • ${ticketNumber}</text>
  <text x="56" y="136" font-family="sans-serif" font-size="16" font-weight="600" fill="#6ee7b7">DOKUMENTASI PENYELESAIAN PETUGAS LAPANGAN</text>
  <text x="56" y="176" font-family="sans-serif" font-size="23" font-weight="bold" fill="#ffffff">${safeTitle}</text>
  <g transform="translate(56, 215)">
    <rect width="688" height="190" rx="10" fill="#064e3b" fill-opacity="0.35" stroke="#059669" stroke-width="1.5" />
    <circle cx="344" cy="76" r="30" fill="#10b981" fill-opacity="0.25" stroke="#34d399" stroke-width="2.5" />
    <path d="M331 76 L340 86 L359 66" stroke="#ecfdf5" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round" />
    <text x="344" y="132" text-anchor="middle" font-family="sans-serif" font-size="15" fill="#d1fae5">Tindakan Perbaikan Fisik Selesai &amp; Terinspeksi</text>
    <text x="344" y="156" text-anchor="middle" font-family="monospace" font-size="13" fill="#6ee7b7">STATUS: RESOLVED (TERMINAL STATE)</text>
  </g>
  <text x="56" y="442" font-family="monospace" font-size="13" fill="#a7f3d0">CivicCare Field Dispatch &amp; Resolution System</text>
</svg>`;
}

function ensureSampleImages() {
  const reportsDir = path.join(process.cwd(), "public", "uploads", "reports");
  const resolutionsDir = path.join(
    process.cwd(),
    "public",
    "uploads",
    "resolutions"
  );

  fs.mkdirSync(reportsDir, { recursive: true });
  fs.mkdirSync(resolutionsDir, { recursive: true });

  const sampleThemes = [
    { idx: 1, cat: "Jalan & Jembatan Rusak", color: "#f59e0b" },
    { idx: 2, cat: "Penerangan Jalan Umum", color: "#3b82f6" },
    { idx: 3, cat: "Drainase & Banjir", color: "#06b6d4" },
    { idx: 4, cat: "Sampah & Kebersihan", color: "#ef4444" },
    { idx: 5, cat: "Fasilitas Taman & Publik", color: "#10b981" },
  ];

  for (let i = 1; i <= 18; i++) {
    const theme = sampleThemes[(i - 1) % sampleThemes.length];
    const ticketNo = `CC-20261117-${String(i).padStart(4, "0")}`;
    const filePath = path.join(reportsDir, `sample-${i}.svg`);
    const svgContent = generateReportSvg(
      ticketNo,
      theme.cat,
      `Bukti Lapangan Tiket #${i} (${theme.cat})`,
      theme.color
    );
    fs.writeFileSync(filePath, svgContent, "utf8");
  }

  for (let i = 1; i <= 5; i++) {
    const ticketNo = `CC-20261117-${String(i + 11).padStart(4, "0")}`;
    const filePath = path.join(resolutionsDir, `resolved-${i}.svg`);
    const svgContent = generateResolutionSvg(
      ticketNo,
      `Bukti Hasil Perbaikan Lapangan #${i}`
    );
    fs.writeFileSync(filePath, svgContent, "utf8");
  }
}

interface SeedReportSeedItem {
  ticketNumber: string;
  title: string;
  description: string;
  status: ReportStatus;
  latitude: number;
  longitude: number;
  addressDetail: string;
  evidenceImageUrl: string;
  resolutionImageUrl?: string;
  resolutionNote?: string;
  rejectionReason?: string;
  reporterKey: "warga1" | "warga2";
  assignedOfficer: boolean;
  categorySlug:
    | "jalan-jembatan"
    | "penerangan-jalan"
    | "drainase-banjir"
    | "sampah-kebersihan"
    | "fasilitas-publik";
  districtCode: "KEC-01" | "KEC-02" | "KEC-03" | "KEC-04" | "KEC-05";
  createdHoursAgo: number;
  verifiedHoursAgo?: number;
  inProgressHoursAgo?: number;
  resolvedHoursAgo?: number;
  rejectedHoursAgo?: number;
  verifyNote?: string;
  progressNote?: string;
}

async function main() {
  console.log("🌱 Memulai proses seeding database CivicCare...");

  // 1. Pastikan direktori & berkas gambar SVG sampel tersedia di disk
  ensureSampleImages();
  console.log("✅ Berkas SVG bukti laporan & resolusi berhasil dibuat di public/uploads/");

  // 2. Bersihkan tabel dari child ke parent secara idempotent
  await prisma.auditLog.deleteMany();
  await prisma.report.deleteMany();
  await prisma.category.deleteMany();
  await prisma.district.deleteMany();
  await prisma.user.deleteMany();
  console.log("🧹 Tabel existing berhasil dibersihkan (idempotent reset).");

  // 3. Seed Demo Users (Password: "Password123!")
  const passwordHash = await bcrypt.hash("Password123!", 10);

  const wargaDemo = await prisma.user.create({
    data: {
      name: "Budi Santoso (Warga)",
      email: "warga@civiccare.id",
      passwordHash,
      role: Role.WARGA,
      phone: "081234567801",
    },
  });

  const wargaSiti = await prisma.user.create({
    data: {
      name: "Siti Aminah",
      email: "siti.warga@civiccare.id",
      passwordHash,
      role: Role.WARGA,
      phone: "081234567802",
    },
  });

  const petugasDemo = await prisma.user.create({
    data: {
      name: "Andi Pratama (Petugas Lapangan)",
      email: "petugas@civiccare.id",
      passwordHash,
      role: Role.PETUGAS,
      phone: "081234567803",
    },
  });

  const adminDemo = await prisma.user.create({
    data: {
      name: "Dr. Rina Wijaya (Admin Command Center)",
      email: "admin@civiccare.id",
      passwordHash,
      role: Role.ADMIN,
      phone: "081234567804",
    },
  });

  console.log("👤 4 akun pengguna (WARGA, PETUGAS, ADMIN) berhasil dibuat.");

  // 4. Seed 5 Master Categories
  const categoryData = [
    {
      name: "Jalan & Jembatan Rusak",
      slug: "jalan-jembatan",
      description:
        "Pelaporan jalan berlubang, aspal ambles, jembatan retak, dan kerusakan perkerasan jalan raya.",
      icon: "Construction",
      isActive: true,
    },
    {
      name: "Penerangan Jalan Umum (PJU)",
      slug: "penerangan-jalan",
      description:
        "Pelaporan lampu jalan padam, tiang PJU miring, atau korsleting jaringan penerangan publik.",
      icon: "Lightbulb",
      isActive: true,
    },
    {
      name: "Drainase & Banjir",
      slug: "drainase-banjir",
      description:
        "Pelaporan gorong-gorong tersumbat, tanggul bocor, dan genangan banjir di jalan protokol maupun permukiman.",
      icon: "CloudRain",
      isActive: true,
    },
    {
      name: "Sampah & Kebersihan Lingkungan",
      slug: "sampah-kebersihan",
      description:
        "Pelaporan tumpukan sampah liar, kontainer TPS penuh meluber, dan limbah yang mengganggu ketertiban umum.",
      icon: "Trash2",
      isActive: true,
    },
    {
      name: "Fasilitas Taman & Ruang Publik",
      slug: "fasilitas-publik",
      description:
        "Pelaporan kerusakan trotoar pejalan kaki, bangku taman kota, pohon tumbang, dan fasilitas disabilitas.",
      icon: "Trees",
      isActive: true,
    },
  ] as const;

  const categoriesBySlug: Record<string, { id: string; name: string }> = {};
  for (const cat of categoryData) {
    const created = await prisma.category.create({ data: cat });
    categoriesBySlug[cat.slug] = { id: created.id, name: created.name };
  }
  console.log("🏷️ 5 Master Categories berhasil dibuat.");

  // 5. Seed 5 Master Districts (Clustered within 5-10km radius around Central Jakarta)
  const districtData = [
    {
      name: "Kecamatan Pusat",
      code: "KEC-01",
      centerLat: -6.1865,
      centerLng: 106.8283,
      isActive: true,
    },
    {
      name: "Kecamatan Utara",
      code: "KEC-02",
      centerLat: -6.1552,
      centerLng: 106.8315,
      isActive: true,
    },
    {
      name: "Kecamatan Selatan",
      code: "KEC-03",
      centerLat: -6.2184,
      centerLng: 106.8240,
      isActive: true,
    },
    {
      name: "Kecamatan Timur",
      code: "KEC-04",
      centerLat: -6.1840,
      centerLng: 106.8625,
      isActive: true,
    },
    {
      name: "Kecamatan Barat",
      code: "KEC-05",
      centerLat: -6.1872,
      centerLng: 106.7975,
      isActive: true,
    },
  ] as const;

  const districtsByCode: Record<string, { id: string; name: string }> = {};
  for (const dist of districtData) {
    const created = await prisma.district.create({ data: dist });
    districtsByCode[dist.code] = { id: created.id, name: created.name };
  }
  console.log("📍 5 Master Districts (KEC-01 s/d KEC-05) berhasil dibuat.");

  // 6. Seed 18 Realistic Geospatial Reports & Chronological Audit Trails
  // Distribution: 4 SUBMITTED, 3 VERIFIED, 4 IN_PROGRESS, 5 RESOLVED, 2 REJECTED
  const seedReports: SeedReportSeedItem[] = [
    // ================= 4 SUBMITTED =================
    {
      ticketNumber: "CC-20261117-0001",
      title: "Lubang Jalan Dalam di Dekat Persimpangan Thamrin",
      description:
        "Terdapat lubang jalan berdiameter sekitar 70 cm dengan kedalaman 15 cm di lajur tengah yang sangat membahayakan pengendara sepeda motor terutama saat malam hari dan hujan.",
      status: ReportStatus.SUBMITTED,
      latitude: -6.1878,
      longitude: 106.8234,
      addressDetail: "Jl. M.H. Thamrin No. 12, depan Halte Transjakarta, Kecamatan Pusat",
      evidenceImageUrl: "/uploads/reports/sample-1.svg",
      reporterKey: "warga1",
      assignedOfficer: false,
      categorySlug: "jalan-jembatan",
      districtCode: "KEC-01",
      createdHoursAgo: 3,
    },
    {
      ticketNumber: "CC-20261117-0002",
      title: "Deretan Lampu PJU Padam Sepanjang 200 Meter",
      description:
        "Sebanyak 6 titik lampu Penerangan Jalan Umum (PJU) mati total sejak dua malam lalu sehingga ruas jalan menjadi gelap gulita dan rawan tindak kriminalitas.",
      status: ReportStatus.SUBMITTED,
      latitude: -6.1578,
      longitude: 106.8342,
      addressDetail: "Jl. Gunung Sahari Raya KM 3, dekat Jembatan Penyeberangan, Kecamatan Utara",
      evidenceImageUrl: "/uploads/reports/sample-2.svg",
      reporterKey: "warga2",
      assignedOfficer: false,
      categorySlug: "penerangan-jalan",
      districtCode: "KEC-02",
      createdHoursAgo: 5,
    },
    {
      ticketNumber: "CC-20261117-0003",
      title: "Saluran Drainase Tersumbat Lumpur & Sampah Plastik",
      description:
        "Mulut saluran air di tepi jalan tertutup endapan lumpur tebal dan plastik sehingga air hujan meluap ke badan jalan setinggi 25 cm setiap kali turun hujan.",
      status: ReportStatus.SUBMITTED,
      latitude: -6.2155,
      longitude: 106.8218,
      addressDetail: "Jl. Jenderal Sudirman Kav. 45, sisi barat jalur lambat, Kecamatan Selatan",
      evidenceImageUrl: "/uploads/reports/sample-3.svg",
      reporterKey: "warga1",
      assignedOfficer: false,
      categorySlug: "drainase-banjir",
      districtCode: "KEC-03",
      createdHoursAgo: 7,
    },
    {
      ticketNumber: "CC-20261117-0004",
      title: "Tumpukan Sampah Liar Meluber ke Bahu Jalan",
      description:
        "Warga tidak bertanggung jawab membuang kantong sampah rumah tangga di pinggir pagar kosong hingga menimbulkan bau menyengat dan mengganggu pejalan kaki.",
      status: ReportStatus.SUBMITTED,
      latitude: -6.1822,
      longitude: 106.8601,
      addressDetail: "Jl. Pramuka Raya No. 64, samping Pasar Genjing, Kecamatan Timur",
      evidenceImageUrl: "/uploads/reports/sample-4.svg",
      reporterKey: "warga2",
      assignedOfficer: false,
      categorySlug: "sampah-kebersihan",
      districtCode: "KEC-04",
      createdHoursAgo: 9,
    },

    // ================= 3 VERIFIED =================
    {
      ticketNumber: "CC-20261117-0005",
      title: "Paving Block Trotoar dan Guiding Block Disabilitas Rusak",
      description:
        "Lantai pemandu tunanetra (guiding block) terkelupas dan permukaan trotoar ambles sepanjang 8 meter akibat akar pohon besar di tepi jalan.",
      status: ReportStatus.VERIFIED,
      latitude: -6.1891,
      longitude: 106.7998,
      addressDetail: "Jl. Tomang Raya No. 28, dekat Simpang Slipi, Kecamatan Barat",
      evidenceImageUrl: "/uploads/reports/sample-5.svg",
      reporterKey: "warga1",
      assignedOfficer: true,
      categorySlug: "fasilitas-publik",
      districtCode: "KEC-05",
      createdHoursAgo: 18,
      verifiedHoursAgo: 14,
      verifyNote:
        "Lokasi dan tingkat kerusakan trotoar telah diverifikasi oleh tim survei Kecamatan Barat. Dijadwalkan pengiriman material paving.",
    },
    {
      ticketNumber: "CC-20261117-0006",
      title: "Retakan Sambungan Ekspansi Jembatan Penyeberangan",
      description:
        "Besi penutup sambungan lantai jembatan terlepas sebagian dan membahayakan pejalan kaki serta lansia yang melintas pada jam sibuk pagi hari.",
      status: ReportStatus.VERIFIED,
      latitude: -6.1842,
      longitude: 106.8312,
      addressDetail: "JPO Cikini Raya depan Stasiun Cikini, Kecamatan Pusat",
      evidenceImageUrl: "/uploads/reports/sample-6.svg",
      reporterKey: "warga2",
      assignedOfficer: true,
      categorySlug: "jalan-jembatan",
      districtCode: "KEC-01",
      createdHoursAgo: 22,
      verifiedHoursAgo: 17,
      verifyNote:
        "Laporan valid. Petugas teknis Bina Marga telah memverifikasi kebutuhan pengelasan ulang pelat sambungan JPO.",
    },
    {
      ticketNumber: "CC-20261117-0007",
      title: "Tiang Lampu Taman Miring Pasca Hujan Angin",
      description:
        "Satu tiang lampu penerangan jalur pedestrian miring sekitar 30 derajat dengan kabel bawah tanah mulai terlihat di permukaan tanah taman.",
      status: ReportStatus.VERIFIED,
      latitude: -6.2205,
      longitude: 106.8271,
      addressDetail: "Taman Kota Setiabudi Barat No. 9, Kecamatan Selatan",
      evidenceImageUrl: "/uploads/reports/sample-7.svg",
      reporterKey: "warga1",
      assignedOfficer: true,
      categorySlug: "penerangan-jalan",
      districtCode: "KEC-03",
      createdHoursAgo: 26,
      verifiedHoursAgo: 20,
      verifyNote:
        "Sudah diverifikasi. Aliran listrik pada tiang tersebut telah diamankan sementara menunggu mobil crane PJU.",
    },

    // ================= 4 IN_PROGRESS =================
    {
      ticketNumber: "CC-20261117-0008",
      title: "Genangan Air Tinggi Akibat Grill Manhole Drainase Hilang",
      description:
        "Penutup besi grill saluran drainase hilang sehingga sampah dedaunan masuk menyumbat pipa utama dan menimbulkan genangan setinggi 30 cm.",
      status: ReportStatus.IN_PROGRESS,
      latitude: -6.1538,
      longitude: 106.8289,
      addressDetail: "Jl. Rajawali Selatan II No. 15, Kecamatan Utara",
      evidenceImageUrl: "/uploads/reports/sample-8.svg",
      reporterKey: "warga2",
      assignedOfficer: true,
      categorySlug: "drainase-banjir",
      districtCode: "KEC-02",
      createdHoursAgo: 34,
      verifiedHoursAgo: 29,
      inProgressHoursAgo: 12,
      verifyNote:
        "Laporan terverifikasi. Ditemukan penyumbatan sedimen dan grill besi hilang di titik koordinat.",
      progressNote:
        "Regu pompa air dan pasukan biru sedang melakukan penyedotan lumpur serta pemasangan grill manhole baru.",
    },
    {
      ticketNumber: "CC-20261117-0009",
      title: "Amblesan Badan Jalan di Dekat Saluran Utilitas Bawah Tanah",
      description:
        "Permukaan aspal turun sekitar 12 cm membentuk cekungan tajam sepanjang 3 meter yang kerap membuat kendaraan mengerem mendadak.",
      status: ReportStatus.IN_PROGRESS,
      latitude: -6.1859,
      longitude: 106.8654,
      addressDetail: "Jl. Cempaka Putih Tengah No. 40, Kecamatan Timur",
      evidenceImageUrl: "/uploads/reports/sample-9.svg",
      reporterKey: "warga1",
      assignedOfficer: true,
      categorySlug: "jalan-jembatan",
      districtCode: "KEC-04",
      createdHoursAgo: 40,
      verifiedHoursAgo: 35,
      inProgressHoursAgo: 15,
      verifyNote:
        "Hasil cek lapangan menunjukkan pemadatan tanah di bawah aspal berkurang. Masuk jadwal penambalan hotmix.",
      progressNote:
        "Tim Satgas Jalan sedang melakukan pembongkaran lapisan aspal rusak dan pemadatan ulang base course.",
    },
    {
      ticketNumber: "CC-20261117-0010",
      title: "Kontainer Sampah TPS Sementara Rusak & Meluber",
      description:
        "Dinding bak kontainer besi di TPS sementara keropos sehingga sampah berceceran ke badan jalan lingkungan warga.",
      status: ReportStatus.IN_PROGRESS,
      latitude: -6.1848,
      longitude: 106.7945,
      addressDetail: "Jl. Kyai Tapa Grogol No. 7, Kecamatan Barat",
      evidenceImageUrl: "/uploads/reports/sample-10.svg",
      reporterKey: "warga2",
      assignedOfficer: true,
      categorySlug: "sampah-kebersihan",
      districtCode: "KEC-05",
      createdHoursAgo: 46,
      verifiedHoursAgo: 38,
      inProgressHoursAgo: 10,
      verifyNote:
        "Diverifikasi oleh Sudin Lingkungan Hidup. Diperlukan armada truk arm-roll pengganti dan pembersihan area TPS.",
      progressNote:
        "Truk pengangkut sedang berada di lokasi untuk mengosongkan kontainer lama dan menyemprot disinfektan di area sekitar.",
    },
    {
      ticketNumber: "CC-20261117-0011",
      title: "Dahan Pohon Pelindung Patah Menggantung di Atas Trotoar",
      description:
        "Cabang pohon angsana berukuran besar patah dan tersangkut di kabel udara tepat di atas jalur pejalan kaki.",
      status: ReportStatus.IN_PROGRESS,
      latitude: -6.1889,
      longitude: 106.8295,
      addressDetail: "Jl. Kebon Sirih No. 32, Kecamatan Pusat",
      evidenceImageUrl: "/uploads/reports/sample-11.svg",
      reporterKey: "warga1",
      assignedOfficer: true,
      categorySlug: "fasilitas-publik",
      districtCode: "KEC-01",
      createdHoursAgo: 30,
      verifiedHoursAgo: 25,
      inProgressHoursAgo: 6,
      verifyNote:
        "Laporan diverifikasi darurat. Tim Pertamanan dan Hutan Kota dikerahkan bersama mobil tangga hidrolik.",
      progressNote:
        "Petugas sedang melakukan pemangkasan bertahap dan pengamanan area pejalan kaki di bawah pohon.",
    },

    // ================= 5 RESOLVED (2 to 48 hours resolution duration) =================
    {
      ticketNumber: "CC-20261117-0012",
      title: "Perbaikan Lubang Jalan Protokol Depan Rumah Sakit Daerah",
      description:
        "Terdapat tiga titik lubang aspal yang mengganggu laju ambulans dan kendaraan umum tepat di depan pintu masuk utama rumah sakit.",
      status: ReportStatus.RESOLVED,
      latitude: -6.1835,
      longitude: 106.8261,
      addressDetail: "Jl. Medan Merdeka Selatan No. 18, Kecamatan Pusat",
      evidenceImageUrl: "/uploads/reports/sample-12.svg",
      resolutionImageUrl: "/uploads/resolutions/resolved-1.svg",
      resolutionNote:
        "Penambalan menggunakan aspal hotmix standar bina marga seluas 12 meter persegi telah selesai dikerjakan dan dipadatkan dengan baby roller. Jalur sudah mulus kembali.",
      reporterKey: "warga1",
      assignedOfficer: true,
      categorySlug: "jalan-jembatan",
      districtCode: "KEC-01",
      createdHoursAgo: 52,
      verifiedHoursAgo: 50,
      inProgressHoursAgo: 47,
      resolvedHoursAgo: 44, // 8 hours resolution time
      verifyNote:
        "Prioritas tinggi karena berada di jalur akses fasilitas kesehatan utama. Segera dijadwalkan pengaspalan.",
      progressNote:
        "Unit cold milling dan penghamparan hotmix sedang bekerja di lokasi.",
    },
    {
      ticketNumber: "CC-20261117-0013",
      title: "Penggantian Lampu LED PJU 120W yang Mati di Simpang Utama",
      description:
        "Lampu PJU utama di persimpangan empat arah padam total akibat kerusakan ballast elektronik setelah hujan petir.",
      status: ReportStatus.RESOLVED,
      latitude: -6.1565,
      longitude: 106.8299,
      addressDetail: "Simpang Jl. Industri Raya No. 5, Kecamatan Utara",
      evidenceImageUrl: "/uploads/reports/sample-13.svg",
      resolutionImageUrl: "/uploads/resolutions/resolved-2.svg",
      resolutionNote:
        "Armatur lampu LED 120 Watt beserta modul driver dan konektor kedap air telah diganti baru. Pengujian nyala lampu menunjukkan pencahayaan normal 100%.",
      reporterKey: "warga2",
      assignedOfficer: true,
      categorySlug: "penerangan-jalan",
      districtCode: "KEC-02",
      createdHoursAgo: 60,
      verifiedHoursAgo: 59,
      inProgressHoursAgo: 57,
      resolvedHoursAgo: 55, // 5 hours resolution time
      verifyNote:
        "Kerusakan terverifikasi pada panel kontrol tiang PJU nomor U-104.",
      progressNote:
        "Teknisi PJU sedang mengganti unit lampu LED menggunakan mobil skylift.",
    },
    {
      ticketNumber: "CC-20261117-0014",
      title: "Pengerukan Sedimen Saluran Air dan Normalisasi Gorong-Gorong",
      description:
        "Gorong-gorong beton di bawah jalan lingkungan mampet total oleh lumpur padat sehingga air meluber ke halaman warga.",
      status: ReportStatus.RESOLVED,
      latitude: -6.2169,
      longitude: 106.8255,
      addressDetail: "Jl. Karet Pedurenan No. 21, Kecamatan Selatan",
      evidenceImageUrl: "/uploads/reports/sample-14.svg",
      resolutionImageUrl: "/uploads/resolutions/resolved-3.svg",
      resolutionNote:
        "Sebanyak 38 karung sedimen lumpur dan sampah telah diangkat dari dalam gorong-gorong sepanjang 45 meter. Aliran air kini lancar tanpa hambatan.",
      reporterKey: "warga1",
      assignedOfficer: true,
      categorySlug: "drainase-banjir",
      districtCode: "KEC-03",
      createdHoursAgo: 84,
      verifiedHoursAgo: 78,
      inProgressHoursAgo: 62,
      resolvedHoursAgo: 48, // 36 hours resolution time
      verifyNote:
        "Diverifikasi oleh tim Sumber Daya Air Kecamatan Selatan. Membutuhkan regu kuras saluran.",
      progressNote:
        "Proses pengurasan sedimen manual dan penyemprotan jetting sedang berlangsung.",
    },
    {
      ticketNumber: "CC-20261117-0015",
      title: "Pembersihan Tumpukan Sampah Liar di Bawah Flyover",
      description:
        "Terdapat timbunan sampah plastik dan sisa bongkaran kayu di kolong jembatan layang yang mengganggu estetika dan kebersihan kota.",
      status: ReportStatus.RESOLVED,
      latitude: -6.1815,
      longitude: 106.8642,
      addressDetail: "Kolong Flyover Rawamangun Barat, Kecamatan Timur",
      evidenceImageUrl: "/uploads/reports/sample-15.svg",
      resolutionImageUrl: "/uploads/resolutions/resolved-4.svg",
      resolutionNote:
        "Seluruh tumpukan sampah seberat 1,8 ton telah diangkut menggunakan 2 unit dump truck Dinas Lingkungan Hidup, dilanjutkan pemasangan spanduk larangan membuang sampah.",
      reporterKey: "warga2",
      assignedOfficer: true,
      categorySlug: "sampah-kebersihan",
      districtCode: "KEC-04",
      createdHoursAgo: 72,
      verifiedHoursAgo: 69,
      inProgressHoursAgo: 64,
      resolvedHoursAgo: 58, // 14 hours resolution time
      verifyNote:
        "Lokasi terverifikasi. Dijadwalkan pengerahan pasukan oranye dan armada truk angkut.",
      progressNote:
        "Pembersihan total dan penyapuan area kolong flyover sedang dilaksanakan.",
    },
    {
      ticketNumber: "CC-20261117-0016",
      title: "Perbaikan Bangku Taman dan Lampu Pedestrian Taman Kota",
      description:
        "Dua unit bangku taman besi cor patah pada bagian sandaran serta lantai batu alam di sekitarnya pecah.",
      status: ReportStatus.RESOLVED,
      latitude: -6.1885,
      longitude: 106.7962,
      addressDetail: "Taman Cattleya Sisi Utara, Kecamatan Barat",
      evidenceImageUrl: "/uploads/reports/sample-16.svg",
      resolutionImageUrl: "/uploads/resolutions/resolved-5.svg",
      resolutionNote:
        "Bangku taman telah diganti dengan rangka besi baru yang dicat antikarat serta lantai batu andesit yang pecah telah dipasang kembali dengan rapi.",
      reporterKey: "warga1",
      assignedOfficer: true,
      categorySlug: "fasilitas-publik",
      districtCode: "KEC-05",
      createdHoursAgo: 96,
      verifiedHoursAgo: 88,
      inProgressHoursAgo: 68,
      resolvedHoursAgo: 52, // 44 hours resolution time
      verifyNote:
        "Laporan diverifikasi oleh pengawas taman wilayah Barat. Suku cadang bangku taman tersedia di gudang dinas.",
      progressNote:
        "Pemasangan bangku baru dan pengecoran dudukan batu andesit sedang berlangsung.",
    },

    // ================= 2 REJECTED =================
    {
      ticketNumber: "CC-20261117-0017",
      title: "Keluhan Renovasi Pagar Halaman Rumah Pribadi",
      description:
        "Mohon petugas dinas memperbaiki engsel pagar garasi rumah pribadi saya yang berkarat dan sulit ditutup.",
      status: ReportStatus.REJECTED,
      latitude: -6.1852,
      longitude: 106.8301,
      addressDetail: "Jl. Menteng Dalam Gang IV No. 11, Kecamatan Pusat",
      evidenceImageUrl: "/uploads/reports/sample-17.svg",
      rejectionReason:
        "Laporan ditolak karena objek yang dilaporkan merupakan properti privat/rumah tinggal pribadi dan bukan fasilitas atau infrastruktur publik yang menjadi kewenangan Pemerintah Daerah.",
      reporterKey: "warga2",
      assignedOfficer: true,
      categorySlug: "fasilitas-publik",
      districtCode: "KEC-01",
      createdHoursAgo: 42,
      rejectedHoursAgo: 39,
    },
    {
      ticketNumber: "CC-20261117-0018",
      title: "Laporan Duplikat Genangan Air yang Sudah Ditangani",
      description:
        "Terdapat genangan air di titik yang sama dengan laporan kemarin sore mohon segera dicek kembali.",
      status: ReportStatus.REJECTED,
      latitude: -6.2192,
      longitude: 106.8229,
      addressDetail: "Jl. Karet Pedurenan No. 21, Kecamatan Selatan",
      evidenceImageUrl: "/uploads/reports/sample-18.svg",
      rejectionReason:
        "Laporan ditolak karena merupakan duplikasi langsung dari tiket #CC-20261117-0014 pada titik koordinat yang sama yang telah selesai dinormalisasi oleh tim lapangan.",
      reporterKey: "warga1",
      assignedOfficer: true,
      categorySlug: "drainase-banjir",
      districtCode: "KEC-03",
      createdHoursAgo: 28,
      rejectedHoursAgo: 24,
    },
  ];

  let totalAuditLogs = 0;

  for (const item of seedReports) {
    const reporter = item.reporterKey === "warga1" ? wargaDemo : wargaSiti;
    const category = categoriesBySlug[item.categorySlug];
    const district = districtsByCode[item.districtCode];

    const createdAt = hoursAgo(item.createdHoursAgo);
    const verifiedAt = item.verifiedHoursAgo
      ? hoursAgo(item.verifiedHoursAgo)
      : null;
    const inProgressAt = item.inProgressHoursAgo
      ? hoursAgo(item.inProgressHoursAgo)
      : null;
    const resolvedAt = item.resolvedHoursAgo
      ? hoursAgo(item.resolvedHoursAgo)
      : null;
    const rejectedAt = item.rejectedHoursAgo
      ? hoursAgo(item.rejectedHoursAgo)
      : null;

    const latestUpdatedAt =
      resolvedAt ?? rejectedAt ?? inProgressAt ?? verifiedAt ?? createdAt;

    const createdReport = await prisma.report.create({
      data: {
        ticketNumber: item.ticketNumber,
        title: item.title,
        description: item.description,
        status: item.status,
        latitude: item.latitude,
        longitude: item.longitude,
        addressDetail: item.addressDetail,
        evidenceImageUrl: item.evidenceImageUrl,
        resolutionImageUrl: item.resolutionImageUrl ?? null,
        resolutionNote: item.resolutionNote ?? null,
        rejectionReason: item.rejectionReason ?? null,
        reporterId: reporter.id,
        assignedOfficerId: item.assignedOfficer ? petugasDemo.id : null,
        categoryId: category.id,
        districtId: district.id,
        verifiedAt,
        inProgressAt,
        resolvedAt,
        rejectedAt,
        createdAt,
        updatedAt: latestUpdatedAt,
      },
    });

    // 1. AuditLog Pertama: null -> SUBMITTED (oleh Warga pelapor)
    await prisma.auditLog.create({
      data: {
        reportId: createdReport.id,
        actorId: reporter.id,
        action: "TICKET_CREATED",
        previousStatus: null,
        newStatus: ReportStatus.SUBMITTED,
        note: `Laporan baru dibuat oleh warga pada wilayah ${district.name} (${category.name}).`,
        createdAt,
      },
    });
    totalAuditLogs++;

    // 2. Jika REJECTED: SUBMITTED -> REJECTED (oleh Petugas / Admin)
    if (item.status === ReportStatus.REJECTED && rejectedAt) {
      await prisma.auditLog.create({
        data: {
          reportId: createdReport.id,
          actorId: petugasDemo.id,
          action: "STATUS_TRANSITION",
          previousStatus: ReportStatus.SUBMITTED,
          newStatus: ReportStatus.REJECTED,
          note:
            item.rejectionReason ??
            "Laporan ditolak karena tidak memenuhi kriteria verifikasi.",
          createdAt: rejectedAt,
        },
      });
      totalAuditLogs++;
    }

    // 3. Jika VERIFIED, IN_PROGRESS, atau RESOLVED: SUBMITTED -> VERIFIED
    if (
      (item.status === ReportStatus.VERIFIED ||
        item.status === ReportStatus.IN_PROGRESS ||
        item.status === ReportStatus.RESOLVED) &&
      verifiedAt
    ) {
      await prisma.auditLog.create({
        data: {
          reportId: createdReport.id,
          actorId: petugasDemo.id,
          action: "STATUS_TRANSITION",
          previousStatus: ReportStatus.SUBMITTED,
          newStatus: ReportStatus.VERIFIED,
          note:
            item.verifyNote ??
            "Laporan telah diverifikasi dan dijadwalkan untuk tindak lanjut petugas lapangan.",
          createdAt: verifiedAt,
        },
      });
      totalAuditLogs++;
    }

    // 4. Jika IN_PROGRESS atau RESOLVED: VERIFIED -> IN_PROGRESS
    if (
      (item.status === ReportStatus.IN_PROGRESS ||
        item.status === ReportStatus.RESOLVED) &&
      inProgressAt
    ) {
      await prisma.auditLog.create({
        data: {
          reportId: createdReport.id,
          actorId: petugasDemo.id,
          action: "STATUS_TRANSITION",
          previousStatus: ReportStatus.VERIFIED,
          newStatus: ReportStatus.IN_PROGRESS,
          note:
            item.progressNote ??
            "Tim petugas lapangan telah berada di titik lokasi dan memulai pengerjaan teknis.",
          createdAt: inProgressAt,
        },
      });
      totalAuditLogs++;
    }

    // 5. Jika RESOLVED: IN_PROGRESS -> RESOLVED
    if (item.status === ReportStatus.RESOLVED && resolvedAt) {
      await prisma.auditLog.create({
        data: {
          reportId: createdReport.id,
          actorId: petugasDemo.id,
          action: "STATUS_TRANSITION",
          previousStatus: ReportStatus.IN_PROGRESS,
          newStatus: ReportStatus.RESOLVED,
          note:
            item.resolutionNote ??
            "Perbaikan lapangan selesai dilaksanakan beserta unggahan dokumentasi bukti penyelesaian.",
          createdAt: resolvedAt,
        },
      });
      totalAuditLogs++;
    }
  }

  console.log(
    `📊 Berhasil melakukan seeding ${seedReports.length} laporan geospasial dan ${totalAuditLogs} catatan AuditLog historis.`
  );
  console.log("🎉 Database seeding CivicCare selesai dengan sukses!");
  void adminDemo;
}

main()
  .catch((error) => {
    console.error("❌ Gagal menjalankan database seeder:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
