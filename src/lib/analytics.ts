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
  getAuditMasterTargetInfo,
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
  avgSatisfactionRating: number | null;
  feedbackCount: number;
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

export interface SurveillanceTrendPoint {
  dateKey: string;
  shortLabel: string;
  fullDateLabel: string;
  healthSanitation: number;
  infrastructure: number;
  total: number;
}

export interface HealthHotspotItem {
  districtId: string;
  districtName: string;
  code: string;
  activeHealthCases: number;
  criticalHighCases: number;
  totalHealthCases: number;
  topCategoryName: string;
  alertLevel: "SIAGA" | "WASPADA";
}

export interface AdminDashboardAnalytics {
  kpi: ExecutiveKpiMetrics;
  reportsByCategory: CategoryBreakdownItem[];
  reportsByDistrict: DistrictBreakdownItem[];
  reportsByStatus: StatusDistributionItem[];
  reportsByPriority: PriorityBreakdownItem[];
  dailyTrend: SurveillanceTrendPoint[];
  healthHotspots: HealthHotspotItem[];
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

export type AnalyticsDateRange = "7d" | "30d" | "90d" | "all";

export function parseAnalyticsDateRange(raw?: string): AnalyticsDateRange {
  if (raw === "7d" || raw === "30d" || raw === "90d" || raw === "all") {
    return raw;
  }
  return "all";
}

function getRangeCutoffDate(range: AnalyticsDateRange): Date | null {
  if (range === "all") return null;
  const days = range === "7d" ? 7 : range === "30d" ? 30 : 90;
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

export async function getAdminDashboardAnalytics(
  range: AnalyticsDateRange = "all"
): Promise<AdminDashboardAnalytics> {
  const cutoffDate = getRangeCutoffDate(range);
  const reportDateWhere = cutoffDate ? { createdAt: { gte: cutoffDate } } : {};

  const [
    reports,
    categories,
    districts,
    publishedBlogCount,
    recentLogs,
    feedbackAgg,
  ] = await Promise.all([
      prisma.report.findMany({
        where: reportDateWhere,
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
          action: true,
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
      prisma.reportFeedback.aggregate({
        where: cutoffDate ? { report: { createdAt: { gte: cutoffDate } } } : {},
        _avg: { rating: true },
        _count: { id: true },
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
      (log.blogPost
        ? `/${log.blogPost.slug.slice(0, 18)}`
        : getAuditMasterTargetInfo(log.action).label),
    targetTitle:
      log.report?.title ?? log.blogPost?.title ?? "Pembaruan Data Master",
    actorName: log.actor.name,
    actorRole: log.actor.role,
    previousState: log.previousState,
    newState: log.newState,
    note: log.note,
    createdAt: log.createdAt.toISOString(),
  }));

  // Compute 10-day surveillance daily trend (anchored to latest report date in WIB)
  const wibKeyFormatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const shortDateFormatter = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "2-digit",
    month: "short",
  });
  const fullDateFormatter = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const latestReportTime =
    reports.length > 0
      ? Math.max(...reports.map((r) => r.createdAt.getTime()))
      : Date.now();
  const anchorDate = new Date(latestReportTime);

  const TREND_DAYS = range === "7d" ? 7 : 10;
  const trendMap = new Map<string, SurveillanceTrendPoint>();
  for (let offset = TREND_DAYS - 1; offset >= 0; offset -= 1) {
    const d = new Date(anchorDate.getTime() - offset * 24 * 60 * 60 * 1000);
    const key = wibKeyFormatter.format(d);
    trendMap.set(key, {
      dateKey: key,
      shortLabel: shortDateFormatter.format(d),
      fullDateLabel: fullDateFormatter.format(d),
      healthSanitation: 0,
      infrastructure: 0,
      total: 0,
    });
  }

  // Compute district health hotspot watch from active HEALTH_SANITATION cases
  const healthDistrictTracker = new Map<
    string,
    {
      districtId: string;
      districtName: string;
      code: string;
      activeHealthCases: number;
      criticalHighCases: number;
      totalHealthCases: number;
      categoryCounts: Map<string, number>;
    }
  >();

  for (const r of reports) {
    const dayKey = wibKeyFormatter.format(r.createdAt);
    const bucket = trendMap.get(dayKey);
    if (bucket) {
      bucket.total += 1;
      if (r.category.domain === "HEALTH_SANITATION") {
        bucket.healthSanitation += 1;
      } else {
        bucket.infrastructure += 1;
      }
    }

    if (r.category.domain === "HEALTH_SANITATION") {
      const isActive =
        r.status === "SUBMITTED" ||
        r.status === "VERIFIED" ||
        r.status === "IN_PROGRESS";

      const entry = healthDistrictTracker.get(r.districtId) ?? {
        districtId: r.districtId,
        districtName: r.district.name,
        code: r.district.code,
        activeHealthCases: 0,
        criticalHighCases: 0,
        totalHealthCases: 0,
        categoryCounts: new Map<string, number>(),
      };

      entry.totalHealthCases += 1;
      if (isActive) {
        entry.activeHealthCases += 1;
        if (r.priority === "CRITICAL" || r.priority === "HIGH") {
          entry.criticalHighCases += 1;
        }
        entry.categoryCounts.set(
          r.category.name,
          (entry.categoryCounts.get(r.category.name) ?? 0) + 1
        );
      } else if (entry.categoryCounts.size === 0) {
        entry.categoryCounts.set(r.category.name, 1);
      }
      healthDistrictTracker.set(r.districtId, entry);
    }
  }

  const dailyTrend = Array.from(trendMap.values());

  const healthHotspots: HealthHotspotItem[] = Array.from(
    healthDistrictTracker.values()
  )
    .filter((item) => item.activeHealthCases > 0)
    .sort((a, b) => {
      if (b.activeHealthCases !== a.activeHealthCases) {
        return b.activeHealthCases - a.activeHealthCases;
      }
      if (b.criticalHighCases !== a.criticalHighCases) {
        return b.criticalHighCases - a.criticalHighCases;
      }
      return b.totalHealthCases - a.totalHealthCases;
    })
    .slice(0, 5)
    .map((item) => {
      let topCategoryName = "Kesehatan & Sanitasi";
      let topCount = -1;
      item.categoryCounts.forEach((count, name) => {
        if (count > topCount) {
          topCount = count;
          topCategoryName = name;
        }
      });

      return {
        districtId: item.districtId,
        districtName: item.districtName,
        code: item.code,
        activeHealthCases: item.activeHealthCases,
        criticalHighCases: item.criticalHighCases,
        totalHealthCases: item.totalHealthCases,
        topCategoryName,
        alertLevel:
          item.activeHealthCases >= 2 || item.criticalHighCases >= 1
            ? "SIAGA"
            : "WASPADA",
      };
    });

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
      avgSatisfactionRating:
        feedbackAgg._avg.rating !== null
          ? Number(feedbackAgg._avg.rating.toFixed(1))
          : null,
      feedbackCount: feedbackAgg._count.id,
    },
    reportsByCategory,
    reportsByDistrict,
    reportsByStatus,
    reportsByPriority,
    dailyTrend,
    healthHotspots,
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
