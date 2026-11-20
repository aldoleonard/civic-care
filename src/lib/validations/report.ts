import { z } from "zod";

export const createReportSchema = z.object({
  title: z
    .string()
    .trim()
    .min(10, "Judul laporan minimal 10 karakter")
    .max(120, "Judul laporan maksimal 120 karakter"),
  categoryId: z.string().trim().min(1, "Kategori penyakit/kesehatan wajib dipilih"),
  districtId: z.string().trim().min(1, "Kecamatan wajib dipilih"),
  addressDetail: z
    .string()
    .trim()
    .max(255, "Detail alamat maksimal 255 karakter")
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined)),
  description: z
    .string()
    .trim()
    .min(20, "Deskripsi kondisi minimal 20 karakter")
    .max(2000, "Deskripsi maksimal 2000 karakter"),
  latitude: z.coerce
    .number({ invalid_type_error: "Titik lokasi peta wajib dipilih" })
    .min(-90, "Latitude tidak valid")
    .max(90, "Latitude tidak valid"),
  longitude: z.coerce
    .number({ invalid_type_error: "Titik lokasi peta wajib dipilih" })
    .min(-180, "Longitude tidak valid")
    .max(180, "Longitude tidak valid"),
});

export type CreateReportInput = z.input<typeof createReportSchema>;
export type CreateReportParsed = z.infer<typeof createReportSchema>;
