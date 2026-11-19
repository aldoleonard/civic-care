import type { ReportStatus } from "@prisma/client";

export const ALLOWED_TRANSITIONS: Record<ReportStatus, ReportStatus[]> = {
  SUBMITTED: ["VERIFIED", "REJECTED"],
  VERIFIED: ["IN_PROGRESS"],
  IN_PROGRESS: ["RESOLVED"],
  RESOLVED: [],
  REJECTED: [],
};

export class InvalidStateTransitionError extends Error {
  public readonly code = "INVALID_STATE_TRANSITION";
  public readonly currentStatus: ReportStatus;
  public readonly nextStatus: ReportStatus;

  constructor(
    message: string,
    currentStatus: ReportStatus,
    nextStatus: ReportStatus
  ) {
    super(message);
    this.name = "InvalidStateTransitionError";
    this.currentStatus = currentStatus;
    this.nextStatus = nextStatus;
  }
}

export function isTerminalStatus(status: ReportStatus): boolean {
  return ALLOWED_TRANSITIONS[status].length === 0;
}

export function getAllowedNextStatuses(
  currentStatus: ReportStatus
): ReportStatus[] {
  return [...ALLOWED_TRANSITIONS[currentStatus]];
}

export function canTransition(
  currentStatus: ReportStatus,
  nextStatus: ReportStatus
): boolean {
  return ALLOWED_TRANSITIONS[currentStatus].includes(nextStatus);
}

export function assertValidTransition(
  currentStatus: ReportStatus,
  nextStatus: ReportStatus
): void {
  if (isTerminalStatus(currentStatus)) {
    throw new InvalidStateTransitionError(
      `Tiket yang sudah berstatus final (${currentStatus}) tidak dapat diubah lagi`,
      currentStatus,
      nextStatus
    );
  }

  if (!canTransition(currentStatus, nextStatus)) {
    throw new InvalidStateTransitionError(
      `Transisi status tidak valid dari ${currentStatus} ke ${nextStatus}`,
      currentStatus,
      nextStatus
    );
  }
}
