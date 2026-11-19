import type { ReportStatus, Role } from "@prisma/client";
import { ArrowRight, History } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  REPORT_STATUS_CONFIG,
  ROLE_BADGE_CONFIG,
  formatDateTimeWIB,
} from "@/lib/status-config";

export interface AuditLogEntryItem {
  id: string;
  action: string;
  previousStatus: ReportStatus | null;
  newStatus: ReportStatus;
  note: string;
  createdAt: Date | string;
  actor: {
    name: string;
    role: Role;
  };
}

export interface AuditTrailTimelineProps {
  logs: AuditLogEntryItem[];
}

export function AuditTrailTimeline({ logs }: AuditTrailTimelineProps) {
  if (logs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-zinc-50/50 px-6 py-10 text-center">
        <History className="mb-2 h-5 w-5 text-zinc-400" />
        <p className="text-xs font-medium text-zinc-600">
          Belum ada catatan riwayat audit pada tiket ini.
        </p>
      </div>
    );
  }

  return (
    <ol className="relative ml-3 space-y-5 border-l border-zinc-200 pl-6">
      {logs.map((log) => {
        const newStatusCfg = REPORT_STATUS_CONFIG[log.newStatus];
        const prevStatusCfg = log.previousStatus
          ? REPORT_STATUS_CONFIG[log.previousStatus]
          : null;
        const roleCfg = ROLE_BADGE_CONFIG[log.actor.role];

        return (
          <li key={log.id} className="relative">
            {/* Timeline Node Dot */}
            <span
              className={cn(
                "absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-white",
                newStatusCfg.dotClass
              )}
              aria-hidden="true"
            />

            {/* Header: Transition & Timestamp */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                {prevStatusCfg ? (
                  <>
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium",
                        prevStatusCfg.badgeClass
                      )}
                    >
                      {prevStatusCfg.shortLabel}
                    </span>
                    <ArrowRight className="h-3 w-3 text-zinc-400" />
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium",
                        newStatusCfg.badgeClass
                      )}
                    >
                      {newStatusCfg.label}
                    </span>
                  </>
                ) : (
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium",
                      newStatusCfg.badgeClass
                    )}
                  >
                    Tiket Dibuat • {newStatusCfg.label}
                  </span>
                )}
              </div>

              <time className="font-mono text-[11px] tabular-nums text-zinc-400">
                {formatDateTimeWIB(log.createdAt)}
              </time>
            </div>

            {/* Actor Row */}
            <div className="mt-1.5 flex items-center gap-2 text-xs text-zinc-600">
              <span className="font-medium text-zinc-900">{log.actor.name}</span>
              <span
                className={cn(
                  "inline-flex items-center rounded-full border px-2 py-0 text-[10px] font-medium",
                  roleCfg.badgeClass
                )}
              >
                {roleCfg.label}
              </span>
            </div>

            {/* Recessed Audit Note */}
            <div className="mt-2 rounded-md border border-zinc-200/80 bg-zinc-50/80 px-3 py-2 text-sm leading-relaxed text-zinc-700">
              {log.note}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
