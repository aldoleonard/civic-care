import type {
  CategoryDomain,
  ReportStatus,
  Role,
  AuditEntityType,
  PriorityLevel,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  REPORT_STATUS_CONFIG,
  PRIORITY_LEVEL_CONFIG,
} from "@/lib/status-meta";
import type { SpatialMapRecord } from "@/components/maps/spatial-surveillance-map";

export interface ExecutiveKpiMetrics {
  totalReports: number;
  activeReports: number;
  submittedCount: number;
  verifiedCount: number;
  inProgressCount: number;
  resolvedReports: number;
  rejectedReports: number;
  nonRejectedReports: number;
  criticalActiveCount: number;
  resolutionRateValue: number;
  resolutionRatePercent: string;
  avgResolutionHoursValue: number | null;
  avgResolutionHours: string;
  slaOnTimeCount: number;
  slaEvaluatedCount: number;
  slaComplianceValue: number | null;
  slaCompliancePercent: string;
  publishedBlogCount: number;
  infrastructureCount: number;
  healthSanitationCount: number;
}

export interface CategoryBreakdownItem {
  categoryName: string;
  domain: CategoryDomain;
  total: number;
  resolved: number;
  active: number;
}

export interface DistrictBreakdownItem {
  districtName: string;
  code: string;
  total: number;
  resolved: number;
  infrastructure: number;
  healthSanitation: number;
}

export interface StatusDistributionItem {
  status: ReportStatus;
  label: string;
  count: number;
  fill: string;
}

export interface PriorityBreakdownItem {
  priority: PriorityLevel;
  label: string;
  count: number;
  percentage: number;
}

export interface RecentAuditPreviewItem {
  id: string;
  entityType: AuditEntityType;
  reportId: string | null;
  blogPostId: string | null;
  blogSlug: string | null;
  targetLabel: string;
  targetTitle: string;
  actorName: string;
  actorRole: Role;
  previousState: string | null;
  newState: string;
  note: string;
  createdAt: string;
}

export interface AdminDashboardAnalytics {
  kpi: ExecutiveKpiMetrics;
  reportsByCategory: CategoryBreakdownItem[];
  reportsByDistrict: DistrictBreakdownItem[];
  reportsByStatus: StatusDistributionItem[];
  reportsByPriority: PriorityBreakdownItem[];
  spatialReports: SpatialMapRecord[];
  recentAuditLogs: RecentAuditPreviewItem[];
  filterCategories: Array<{ id: string; name: string; domain: CategoryDomain }>;
  filterDistricts: Array<{ id: string; name: string }>;
}

const ORDERED_STATUSES: ReportStatus[] = [
  "SUBMITTED",
  "VERIFIED",
  "IN_PROGRESS",
  "RESOLVED",
  "REJECTED",
];

const ORDERED_PRIORITIES: PriorityLevel[] = [
  "CRITICAL",
  "HIGH",
  "MEDIUM",
  "LOW",
];

export async function getAdminDashboardAnalytics(): Promise<AdminDashboardAnalytics> {
  const [reports, categories, districts, publishedBlogCount, recentLogs] =
    await Promise.all([
      prisma.report.findMany({
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          ticketNumber: true,
          title: true,
          status: true,
          priority: true,
          targetDate: true,
          latitude: true,
          longitude: true,
          evidenceImageUrl: true,
          categoryId: true,
          districtId: true,
          createdAt: true,
          resolvedAt: true,
          category: { select: { name: true, domain: true } },
          district: { select: { name: true, code: true } },
        },
      }),
      prisma.category.findMany({
        orderBy: [{ domain: "asc" }, { name: "asc" }],
        select: { id: true, name: true, domain: true },
      }),
      prisma.district.findMany({
        orderBy: { name: "asc" },
        select: { id: true, name: true, code: true },
      }),
      prisma.blogPost.count({
        where: { status: "PUBLISHED" },
      }),
      prisma.auditLog.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          entityType: true,
          reportId: true,
          blogPostId: true,
          previousState: true,
          newState: true,
          note: true,
          createdAt: true,
          actor: { select: { name: true, role: true } },
          report: { select: { ticketNumber: true, title: true } },
          blogPost: { select: { slug: true, title: true } },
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

  const priorityCounts: Record<PriorityLevel, number> = {
    LOW: 0,
    MEDIUM: 0,
    HIGH: 0,
    CRITICAL: 0,
  };

  const categoryMap = new Map<string, CategoryBreakdownItem>();
  for (const cat of categories) {
    categoryMap.set(cat.id, {
      categoryName: cat.name,
      domain: cat.domain,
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
      infrastructure: 0,
      healthSanitation: 0,
    });
  }

  let criticalActiveCount = 0;
  let infrastructureCount = 0;
  let healthSanitationCount = 0;
  let totalResolutionHoursSum = 0;
  let resolvedDurationCount = 0;
  let slaOnTimeCount = 0;
  let slaEvaluatedCount = 0;

  const spatialReports: SpatialMapRecord[] = [];

  for (const r of reports) {
    statusCounts[r.status] += 1;
    priorityCounts[r.priority] += 1;
    if (r.category.domain === "INFRASTRUCTURE") {
      infrastructureCount += 1;
    } else {
      healthSanitationCount += 1;
    }

    const isActive =
      r.status === "SUBMITTED" ||
      r.status === "VERIFIED" ||
      r.status === "IN_PROGRESS";

    if (isActive && (r.priority === "CRITICAL" || r.priority === "HIGH")) {
      criticalActiveCount += 1;
    }

    const catRow = categoryMap.get(r.categoryId) ?? {
      categoryName: r.category.name,
      domain: r.category.domain,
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
      infrastructure: 0,
      healthSanitation: 0,
    };
    distRow.total += 1;
    if (r.status === "RESOLVED") distRow.resolved += 1;
    if (r.category.domain === "INFRASTRUCTURE") {
      distRow.infrastructure += 1;
    } else {
      distRow.healthSanitation += 1;
    }
    districtMap.set(r.districtId, distRow);

    if (r.status === "RESOLVED" && r.resolvedAt) {
      const diffMs = r.resolvedAt.getTime() - r.createdAt.getTime();
      if (diffMs >= 0) {
        totalResolutionHoursSum += diffMs / (1000 * 60 * 60);
        resolvedDurationCount += 1;
      }

      if (r.targetDate) {
        slaEvaluatedCount += 1;
        if (r.resolvedAt.getTime() <= r.targetDate.getTime()) {
          slaOnTimeCount += 1;
        }
      }
    }

    spatialReports.push({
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

  const slaComplianceValue =
    slaEvaluatedCount > 0
      ? Number(((slaOnTimeCount / slaEvaluatedCount) * 100).toFixed(1))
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

  const reportsByPriority: PriorityBreakdownItem[] = ORDERED_PRIORITIES.map(
    (priority) => {
      const count = priorityCounts[priority];
      const percentage =
        totalReports > 0 ? Number(((count / totalReports) * 100).toFixed(1)) : 0;
      return {
        priority,
        label: PRIORITY_LEVEL_CONFIG[priority].label,
        count,
        percentage,
      };
    }
  );

  const recentAuditLogs: RecentAuditPreviewItem[] = recentLogs.map((log) => ({
    id: log.id,
    entityType: log.entityType,
    reportId: log.reportId,
    blogPostId: log.blogPostId,
    blogSlug: log.blogPost?.slug ?? null,
    targetLabel:
      log.report?.ticketNumber ??
      (log.blogPost ? `/${log.blogPost.slug.slice(0, 18)}` : "MASTER_DATA"),
    targetTitle:
      log.report?.title ?? log.blogPost?.title ?? "Pembaruan Data Master",
    actorName: log.actor.name,
    actorRole: log.actor.role,
    previousState: log.previousState,
    newState: log.newState,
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
      criticalActiveCount,
      resolutionRateValue,
      resolutionRatePercent: `${resolutionRateValue.toFixed(1)}%`,
      avgResolutionHoursValue,
      avgResolutionHours:
        avgResolutionHoursValue !== null
          ? `${avgResolutionHoursValue.toFixed(1)} Jam`
          : "-",
      slaOnTimeCount,
      slaEvaluatedCount,
      slaComplianceValue,
      slaCompliancePercent:
        slaComplianceValue !== null ? `${slaComplianceValue.toFixed(1)}%` : "-",
      publishedBlogCount,
      infrastructureCount,
      healthSanitationCount,
    },
    reportsByCategory,
    reportsByDistrict,
    reportsByStatus,
    reportsByPriority,
    spatialReports,
    recentAuditLogs,
    filterCategories: categories.map((c) => ({
      id: c.id,
      name: c.name,
      domain: c.domain,
    })),
    filterDistricts: districts.map((d) => ({ id: d.id, name: d.name })),
  };
}
