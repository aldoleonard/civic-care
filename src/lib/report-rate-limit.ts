export const MAX_CITIZEN_REPORTS_PER_HOUR = 5;
export const MAX_REJECTED_REPORTS_LAST_30D = 3;

export interface ReportQuotaCheckInput {
  recentHourCount: number;
  rejectedLast30DaysCount: number;
}

export interface ReportQuotaCheckResult {
  allowed: boolean;
  reason?: string;
}

export function evaluateCitizenReportQuota(
  input: ReportQuotaCheckInput
): ReportQuotaCheckResult {
  if (input.recentHourCount >= MAX_CITIZEN_REPORTS_PER_HOUR) {
    return {
      allowed: false,
      reason: `Batas pengiriman tercapai (maksimal ${MAX_CITIZEN_REPORTS_PER_HOUR} laporan per jam). Tunggu beberapa saat sebelum mengirim laporan baru.`,
    };
  }

  if (input.rejectedLast30DaysCount >= MAX_REJECTED_REPORTS_LAST_30D) {
    return {
      allowed: false,
      reason:
        "Akun Anda sementara dibatasi mengirim laporan baru karena terdapat 3 atau lebih laporan tidak valid/ditolak dalam 30 hari terakhir. Hubungi admin layanan jika ini kekeliruan.",
    };
  }

  return { allowed: true };
}
