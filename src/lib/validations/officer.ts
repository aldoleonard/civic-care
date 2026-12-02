import { z } from "zod";

export const PRIORITY_LEVEL_VALUES = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "CRITICAL",
] as const;

function isTodayOrFutureDateString(value: string): boolean {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return false;

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const targetDay = new Date(parsed);
  targetDay.setHours(23, 59, 59, 999);

  return targetDay.getTime() >= todayStart.getTime();
}

export const verifyReportSchema = z.object({
  reportId: z.string().trim().min(1, "ID laporan wajib disertakan"),
  priority: z.enum(PRIORITY_LEVEL_VALUES, {
    errorMap: () => ({ message: "Tingkat prioritas proyek wajib dipilih" }),
  }),
  targetDate: z
    .string()
    .trim()
    .min(1, "Target tenggat SLA wajib ditetapkan")
    .refine(
      (val) => !Number.isNaN(Date.parse(val)),
      "Format tanggal tenggat SLA tidak valid"
    )
    .refine(
      isTodayOrFutureDateString,
      "Target tenggat SLA tidak boleh berada di masa lalu"
    ),
  note: z
    .string()
    .trim()
    .max(500, "Catatan verifikasi maksimal 500 karakter")
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined)),
});

export const rejectReportSchema = z.object({
  reportId: z.string().trim().min(1, "ID laporan wajib disertakan"),
  rejectionReason: z
    .string()
    .trim()
    .min(15, "Alasan penolakan wajib diisi minimal 15 karakter")
    .max(1000, "Alasan penolakan maksimal 1000 karakter"),
});

export const startProgressSchema = z.object({
  reportId: z.string().trim().min(1, "ID laporan wajib disertakan"),
  note: z
    .string()
    .trim()
    .max(500, "Catatan penanganan maksimal 500 karakter")
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined)),
});

export const resolveReportSchema = z.object({
  reportId: z.string().trim().min(1, "ID laporan wajib disertakan"),
  resolutionNote: z
    .string()
    .trim()
    .min(15, "Catatan penanganan wajib diisi minimal 15 karakter")
    .max(1000, "Catatan penanganan maksimal 1000 karakter"),
});

export type VerifyReportInput = z.input<typeof verifyReportSchema>;
export type RejectReportInput = z.infer<typeof rejectReportSchema>;
export type StartProgressInput = z.input<typeof startProgressSchema>;
export type ResolveReportInput = z.infer<typeof resolveReportSchema>;
