import type { Role } from "@prisma/client";
import { ArrowRight, History } from "lucide-react";
import {
  getAuditStateDisplay,
  ROLE_BADGE_CONFIG,
  formatDateTimeWIB,
} from "@/lib/status-meta";

export interface AuditLogEntryItem {
  id: string;
  action: string;
  previousState: string | null;
  newState: string;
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

const STATE_DOT_COLORS: Record<string, string> = {
  SUBMITTED: "#64748B",
  VERIFIED: "#0284C7",
  IN_PROGRESS: "#D97706",
  RESOLVED: "#1B614B",
  REJECTED: "#DC2626",
  PUBLISHED: "#1B614B",
  DRAFT: "#D97706",
  ARCHIVED: "#64748B",
};

function formatShortName(raw: string): string {
  return raw.replace(/\s*\([^)]*\)\s*/g, "").trim() || raw;
}

export function AuditTrailTimeline({ logs }: AuditTrailTimelineProps) {
  if (logs.length === 0) {
    return (
      <div className="squircle-lg flex flex-col items-center justify-center border border-dashed border-[#DCE4DF] bg-[#F8FAF8] px-6 py-10 text-center">
        <History className="mb-2 h-5 w-5 text-[#6B7671]" aria-hidden="true" />
        <p className="text-sm font-medium text-[#4A5550]">
          Belum ada catatan riwayat penanganan pada laporan ini.
        </p>
      </div>
    );
  }

  return (
    <ol className="relative ml-2.5 space-y-6 border-l border-[#DCE4DF] pl-6">
      {logs.map((log) => {
        const newStateCfg = getAuditStateDisplay(log.newState);
        const prevStateCfg = log.previousState
          ? getAuditStateDisplay(log.previousState)
          : null;
        const roleCfg = ROLE_BADGE_CONFIG[log.actor.role];
        const dotColor = STATE_DOT_COLORS[log.newState] ?? "#1B614B";

        return (
          <li key={log.id} className="relative w-full max-w-none">
            <span
              className="absolute -left-[29px] top-1.5 inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full ring-4 ring-white"
              style={{ backgroundColor: dotColor }}
              aria-hidden="true"
            />

            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="inline-flex flex-wrap items-center gap-2 text-sm">
                {prevStateCfg ? (
                  <>
                    <span className="font-medium text-[#4A5550]">
                      {prevStateCfg.shortLabel}
                    </span>
                    <ArrowRight
                      className="h-3.5 w-3.5 text-[#8C9993]"
                      aria-hidden="true"
                    />
                    <span className="font-bold text-[#18201D]">
                      {newStateCfg.label}
                    </span>
                  </>
                ) : (
                  <span className="font-bold text-[#18201D]">
                    Laporan Masuk ({newStateCfg.shortLabel})
                  </span>
                )}
              </div>

              <time className="text-sm tabular-nums text-[#4A5550]">
                {formatDateTimeWIB(log.createdAt)}
              </time>
            </div>

            <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-[#4A5550]">
              <span className="font-semibold text-[#18201D]">
                {formatShortName(log.actor.name)}
              </span>
              <span aria-hidden="true" className="text-[#9AA8A1]">
                ·
              </span>
              <span>{roleCfg.label}</span>
            </p>

            <p className="mt-2 max-w-none text-sm leading-[1.6] text-[#4A5550]">
              {log.note}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
