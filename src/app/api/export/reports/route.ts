import { NextRequest, NextResponse } from "next/server";
import {
  CategoryDomain,
  PriorityLevel,
  Prisma,
  ReportStatus,
} from "@prisma/client";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  CATEGORY_DOMAIN_CONFIG,
  PRIORITY_LEVEL_CONFIG,
  REPORT_STATUS_CONFIG,
  formatDateTimeWIB,
} from "@/lib/status-meta";
import { buildCsvDocument } from "@/lib/security/csv-export";

const VALID_STATUSES = new Set<string>(Object.values(ReportStatus));
const VALID_DOMAINS = new Set<string>(Object.values(CategoryDomain));
const VALID_PRIORITIES = new Set<string>(Object.values(PriorityLevel));

export async function GET(request: NextRequest) {
  const session = await auth();
  const user = session?.user;

  if (!user) {
    return NextResponse.json(
      { error: "Autentikasi diperlukan." },
      { status: 401 }
    );
  }

  if (user.role !== "ADMIN" && user.role !== "PETUGAS") {
    return NextResponse.json(
      { error: "Akses ditolak. Khusus Admin atau Petugas." },
      { status: 403 }
    );
  }

  const sp = request.nextUrl.searchParams;
  const rawStatus = sp.get("status") ?? "";
  const rawDomain = sp.get("domain") ?? "";
  const rawPriority = sp.get("priority") ?? "";
  const districtId = sp.get("districtId")?.trim() ?? "";
  const categoryId = sp.get("categoryId")?.trim() ?? "";
  const search = sp.get("q")?.trim() ?? "";

  const whereClause: Prisma.ReportWhereInput = {};
  if (VALID_STATUSES.has(rawStatus)) {
    whereClause.status = rawStatus as ReportStatus;
  }
  if (VALID_DOMAINS.has(rawDomain)) {
    whereClause.category = { domain: rawDomain as CategoryDomain };
  }
  if (VALID_PRIORITIES.has(rawPriority)) {
    whereClause.priority = rawPriority as PriorityLevel;
  }
  if (districtId) {
    whereClause.districtId = districtId;
  }
  if (categoryId) {
    whereClause.categoryId = categoryId;
  }
  if (search) {
    whereClause.OR = [
      { ticketNumber: { contains: search, mode: "insensitive" } },
      { title: { contains: search, mode: "insensitive" } },
    ];
  }

  const reports = await prisma.report.findMany({
    where: whereClause,
    orderBy: [{ createdAt: "desc" }],
    include: {
      category: { select: { name: true, domain: true } },
      district: { select: { name: true, code: true } },
      reporter: { select: { name: true } },
      assignedOfficer: { select: { name: true } },
    },
  });

  const headers = [
    "Nomor Tiket",
    "Tanggal Masuk (WIB)",
    "Judul Laporan",
    "Domain Layanan",
    "Kategori",
    "Kecamatan",
    "Kode Wilayah",
    "Prioritas",
    "Status",
    "Target SLA (WIB)",
    "Tanggal Selesai (WIB)",
    "Pelapor",
    "Petugas Penanggung Jawab",
    "Koordinat",
  ];

  const rows = reports.map((r) => [
    r.ticketNumber,
    formatDateTimeWIB(r.createdAt),
    r.title,
    CATEGORY_DOMAIN_CONFIG[r.category.domain].label,
    r.category.name,
    r.district.name,
    r.district.code,
    PRIORITY_LEVEL_CONFIG[r.priority].label,
    REPORT_STATUS_CONFIG[r.status].label,
    r.targetDate ? formatDateTimeWIB(r.targetDate) : "Belum ditetapkan",
    r.resolvedAt ? formatDateTimeWIB(r.resolvedAt) : "-",
    r.reporter.name,
    r.assignedOfficer?.name ?? "Belum ditugaskan",
    `${r.latitude.toFixed(5)}, ${r.longitude.toFixed(5)}`,
  ]);

  const csv = buildCsvDocument(headers, rows);
  const dateStamp = new Date().toISOString().slice(0, 10);

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="rekap-laporan-civic-care-${dateStamp}.csv"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
