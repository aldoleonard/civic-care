import { NextRequest, NextResponse } from "next/server";
import { AuditEntityType, Prisma, Role } from "@prisma/client";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  AUDIT_ENTITY_CONFIG,
  ROLE_BADGE_CONFIG,
  formatDateTimeWIB,
  getAuditStateDisplay,
} from "@/lib/status-meta";
import { buildCsvDocument } from "@/lib/security/csv-export";

const VALID_ENTITY_TYPES = new Set<string>(Object.values(AuditEntityType));
const VALID_ROLES = new Set<string>(Object.values(Role));

export async function GET(request: NextRequest) {
  const session = await auth();
  const user = session?.user;

  if (!user) {
    return NextResponse.json(
      { error: "Autentikasi diperlukan." },
      { status: 401 }
    );
  }

  if (user.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Akses ditolak. Khusus Admin." },
      { status: 403 }
    );
  }

  const sp = request.nextUrl.searchParams;
  const rawEntity = sp.get("entityType") ?? "";
  const rawRole = sp.get("role") ?? "";
  const search = sp.get("q")?.trim() ?? "";

  const whereClause: Prisma.AuditLogWhereInput = {};
  if (VALID_ENTITY_TYPES.has(rawEntity)) {
    whereClause.entityType = rawEntity as AuditEntityType;
  }
  if (VALID_ROLES.has(rawRole)) {
    whereClause.actor = { role: rawRole as Role };
  }
  if (search) {
    whereClause.OR = [
      { note: { contains: search, mode: "insensitive" } },
      { action: { contains: search, mode: "insensitive" } },
      {
        report: {
          ticketNumber: { contains: search, mode: "insensitive" },
        },
      },
      {
        blogPost: {
          slug: { contains: search, mode: "insensitive" },
        },
      },
    ];
  }

  const logs = await prisma.auditLog.findMany({
    where: whereClause,
    orderBy: { createdAt: "desc" },
    take: 1000,
    include: {
      actor: { select: { name: true, role: true } },
      report: { select: { ticketNumber: true } },
      blogPost: { select: { slug: true } },
    },
  });

  const headers = [
    "Waktu (WIB)",
    "Tipe Aktivitas",
    "Referensi",
    "Aksi",
    "Status Sebelumnya",
    "Status Baru",
    "Aktor",
    "Peran Aktor",
    "Catatan",
  ];

  const rows = logs.map((log) => [
    formatDateTimeWIB(log.createdAt),
    AUDIT_ENTITY_CONFIG[log.entityType].label,
    log.report?.ticketNumber ??
      (log.blogPost ? `/blog/${log.blogPost.slug}` : "Data Master"),
    log.action,
    log.previousState ? getAuditStateDisplay(log.previousState).label : "-",
    getAuditStateDisplay(log.newState).label,
    log.actor.name,
    ROLE_BADGE_CONFIG[log.actor.role].label,
    log.note ?? "-",
  ]);

  const csv = buildCsvDocument(headers, rows);
  const dateStamp = new Date().toISOString().slice(0, 10);

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="log-audit-civic-care-${dateStamp}.csv"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
