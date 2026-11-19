import { z } from "zod";

export const createReportSchema = z.object({
  title: z
    .string()
    .trim()
    .min(10, "Judul laporan minimal 10 karakter")
    .max(120, "Judul laporan maksimal 120 karakter"),
  categoryId: z.string().trim().min(1, "Kategori wajib dipilih"),
  districtId: z.string().trim().min(1, "Wilayah/Kecamatan wajib dipilih"),
  addressDetail: z
    .string()
    .trim()
    .min(10, "Detail alamat/patokan minimal 10 karakter")
    .max(255, "Detail alamat maksimal 255 karakter"),
  description: z
    .string()
    .trim()
    .min(20, "Deskripsi kerusakan minimal 20 karakter")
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

export type CreateReportInput = z.infer<typeof createReportSchema>;
