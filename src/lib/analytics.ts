import type { ReportStatus, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { REPORT_STATUS_CONFIG } from "@/lib/status-config";

export interface ExecutiveKpiMetrics {
  totalReports: number;
  activeReports: number;
  submittedCount: number;
  verifiedCount: number;
  inProgressCount: number;
  resolvedReports: number;
  rejectedReports: number;
  nonRejectedReports: number;
  resolutionRateValue: number;
  resolutionRatePercent: string;
  avgResolutionHoursValue: number | null;
  avgResolutionHours: string;
}

export interface CategoryBreakdownItem {
  categoryName: string;
  total: number;
  resolved: number;
  active: number;
}

export interface DistrictBreakdownItem {
  districtName: string;
  code: string;
  total: number;
  resolved: number;
}

export interface StatusDistributionItem {
  status: ReportStatus;
  label: string;
  count: number;
  fill: string;
}

export interface SpatialSurveillancePoint {
  id: string;
  ticketNumber: string;
  title: string;
  status: ReportStatus;
  latitude: number;
  longitude: number;
  addressDetail: string | null;
  evidenceImageUrl: string;
  categoryId: string;
  categoryName: string;
  districtId: string;
  districtName: string;
  districtCode: string;
  createdAt: string;
}

export interface RecentAuditPreviewItem {
  id: string;
  reportId: string;
  ticketNumber: string;
  reportTitle: string;
  actorName: string;
  actorRole: Role;
  previousStatus: ReportStatus | null;
  newStatus: ReportStatus;
  note: string;
  createdAt: string;
}

export interface AdminDashboardAnalytics {
  kpi: ExecutiveKpiMetrics;
  reportsByCategory: CategoryBreakdownItem[];
  reportsByDistrict: DistrictBreakdownItem[];
  reportsByStatus: StatusDistributionItem[];
  spatialReports: SpatialSurveillancePoint[];
  recentAuditLogs: RecentAuditPreviewItem[];
  filterCategories: Array<{ id: string; name: string }>;
  filterDistricts: Array<{ id: string; name: string }>;
}

const ORDERED_STATUSES: ReportStatus[] = [
  "SUBMITTED",
  "VERIFIED",
  "IN_PROGRESS",
  "RESOLVED",
  "REJECTED",
];

export async function getAdminDashboardAnalytics(): Promise<AdminDashboardAnalytics> {
  const [reports, categories, districts, recentLogs] = await Promise.all([
    prisma.report.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        ticketNumber: true,
        title: true,
        status: true,
        latitude: true,
        longitude: true,
        addressDetail: true,
        evidenceImageUrl: true,
        categoryId: true,
        districtId: true,
        createdAt: true,
        resolvedAt: true,
        category: { select: { name: true } },
        district: { select: { name: true, code: true } },
      },
    }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.district.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, code: true },
    }),
    prisma.auditLog.findMany({
      take: 6,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        reportId: true,
        previousStatus: true,
        newStatus: true,
        note: true,
        createdAt: true,
        actor: { select: { name: true, role: true } },
        report: { select: { ticketNumber: true, title: true } },
      },
    }),
  ]);

  const statusCounts: Record<ReportStatus, number> = {
    SUBMITTED: 0,
    VERIFIED: 0,
    IN_PROGRESS: 0,
    RESOLVED: 0,
    REJECTED: 0,
  };

  const categoryMap = new Map<string, CategoryBreakdownItem>();
  for (const cat of categories) {
    categoryMap.set(cat.id, {
      categoryName: cat.name,
      total: 0,
      resolved: 0,
      active: 0,
    });
  }

  const districtMap = new Map<string, DistrictBreakdownItem>();
  for (const dist of districts) {
    districtMap.set(dist.id, {
      districtName: dist.name,
      code: dist.code,
      total: 0,
      resolved: 0,
    });
  }

  let totalResolutionHoursSum = 0;
  let resolvedDurationCount = 0;

  const spatialReports: SpatialSurveillancePoint[] = [];

  for (const r of reports) {
    statusCounts[r.status] += 1;

    const isActive =
      r.status === "SUBMITTED" ||
      r.status === "VERIFIED" ||
      r.status === "IN_PROGRESS";

    const catRow = categoryMap.get(r.categoryId) ?? {
      categoryName: r.category.name,
      total: 0,
      resolved: 0,
      active: 0,
    };
    catRow.total += 1;
    if (r.status === "RESOLVED") catRow.resolved += 1;
    if (isActive) catRow.active += 1;
    categoryMap.set(r.categoryId, catRow);

    const distRow = districtMap.get(r.districtId) ?? {
      districtName: r.district.name,
      code: r.district.code,
      total: 0,
      resolved: 0,
    };
    distRow.total += 1;
    if (r.status === "RESOLVED") distRow.resolved += 1;
    districtMap.set(r.districtId, distRow);

    if (r.status === "RESOLVED" && r.resolvedAt) {
      const diffMs = r.resolvedAt.getTime() - r.createdAt.getTime();
      if (diffMs >= 0) {
        totalResolutionHoursSum += diffMs / (1000 * 60 * 60);
        resolvedDurationCount += 1;
      }
    }

    spatialReports.push({
      id: r.id,
      ticketNumber: r.ticketNumber,
      title: r.title,
      status: r.status,
      latitude: r.latitude,
      longitude: r.longitude,
      addressDetail: r.addressDetail,
      evidenceImageUrl: r.evidenceImageUrl,
      categoryId: r.categoryId,
      categoryName: r.category.name,
      districtId: r.districtId,
      districtName: r.district.name,
      districtCode: r.district.code,
      createdAt: r.createdAt.toISOString(),
    });
  }

  const totalReports = reports.length;
  const activeReports =
    statusCounts.SUBMITTED + statusCounts.VERIFIED + statusCounts.IN_PROGRESS;
  const resolvedReports = statusCounts.RESOLVED;
  const rejectedReports = statusCounts.REJECTED;
  const nonRejectedReports = totalReports - rejectedReports;

  const resolutionRateValue =
    nonRejectedReports > 0
      ? Number(((resolvedReports / nonRejectedReports) * 100).toFixed(1))
      : 0;

  const avgResolutionHoursValue =
    resolvedDurationCount > 0
      ? Number((totalResolutionHoursSum / resolvedDurationCount).toFixed(1))
      : null;

  const reportsByCategory = Array.from(categoryMap.values()).sort(
    (a, b) => b.total - a.total
  );

  const reportsByDistrict = Array.from(districtMap.values()).sort(
    (a, b) => b.total - a.total
  );

  const reportsByStatus: StatusDistributionItem[] = ORDERED_STATUSES.map(
    (status) => ({
      status,
      label: REPORT_STATUS_CONFIG[status].label,
      count: statusCounts[status],
      fill: REPORT_STATUS_CONFIG[status].hex,
    })
  );

  const recentAuditLogs: RecentAuditPreviewItem[] = recentLogs.map((log) => ({
    id: log.id,
    reportId: log.reportId,
    ticketNumber: log.report.ticketNumber,
    reportTitle: log.report.title,
    actorName: log.actor.name,
    actorRole: log.actor.role,
    previousStatus: log.previousStatus,
    newStatus: log.newStatus,
    note: log.note,
    createdAt: log.createdAt.toISOString(),
  }));

  return {
    kpi: {
      totalReports,
      activeReports,
      submittedCount: statusCounts.SUBMITTED,
      verifiedCount: statusCounts.VERIFIED,
      inProgressCount: statusCounts.IN_PROGRESS,
      resolvedReports,
      rejectedReports,
      nonRejectedReports,
      resolutionRateValue,
      resolutionRatePercent: `${resolutionRateValue.toFixed(1)}%`,
      avgResolutionHoursValue,
      avgResolutionHours:
        avgResolutionHoursValue !== null
          ? `${avgResolutionHoursValue.toFixed(1)} Jam`
          : "-",
    },
    reportsByCategory,
    reportsByDistrict,
    reportsByStatus,
    spatialReports,
    recentAuditLogs,
    filterCategories: categories.map((c) => ({ id: c.id, name: c.name })),
    filterDistricts: districts.map((d) => ({ id: d.id, name: d.name })),
  };
}
