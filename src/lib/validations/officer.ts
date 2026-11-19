import { z } from "zod";

export const verifyReportSchema = z.object({
  reportId: z.string().trim().min(1, "ID laporan wajib disertakan"),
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
    .min(15, "Catatan penyelesaian wajib diisi minimal 15 karakter")
    .max(1000, "Catatan penyelesaian maksimal 1000 karakter"),
});

export type VerifyReportInput = z.input<typeof verifyReportSchema>;
export type RejectReportInput = z.infer<typeof rejectReportSchema>;
export type StartProgressInput = z.input<typeof startProgressSchema>;
export type ResolveReportInput = z.infer<typeof resolveReportSchema>;
