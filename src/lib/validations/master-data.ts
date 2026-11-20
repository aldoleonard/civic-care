import { z } from "zod";

export const CURATED_CIVIC_ICONS = [
  "Construction",
  "Lightbulb",
  "CloudRain",
  "Bug",
  "Wind",
  "Droplets",
  "ShieldAlert",
  "Trash2",
] as const;

export type CuratedCivicIcon = (typeof CURATED_CIVIC_ICONS)[number];

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Nama kategori minimal 3 karakter")
    .max(80, "Nama kategori maksimal 80 karakter"),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "Slug minimal 3 karakter")
    .max(80, "Slug maksimal 80 karakter")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung tunggal (-)"
    ),
  domain: z.enum(["INFRASTRUCTURE", "HEALTH_SANITATION"], {
    errorMap: () => ({ message: "Pilih domain layanan yang valid" }),
  }),
  description: z
    .string()
    .trim()
    .max(300, "Deskripsi maksimal 300 karakter")
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined)),
  icon: z.enum(CURATED_CIVIC_ICONS, {
    errorMap: () => ({
      message: "Pilih salah satu ikon layanan yang tersedia",
    }),
  }),
  isActive: z.boolean().default(true),
});

export const districtSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Nama kecamatan minimal 3 karakter")
    .max(80, "Nama kecamatan maksimal 80 karakter"),
  code: z
    .string()
    .trim()
    .toUpperCase()
    .min(3, "Kode kecamatan minimal 3 karakter")
    .max(20, "Kode kecamatan maksimal 20 karakter")
    .regex(
      /^[A-Z0-9-]+$/,
      "Kode kecamatan hanya boleh berisi huruf kapital, angka, dan tanda hubung (-)"
    ),
  centerLat: z.coerce
    .number({ invalid_type_error: "Latitude harus berupa angka valid" })
    .min(-90, "Latitude minimal -90")
    .max(90, "Latitude maksimal 90"),
  centerLng: z.coerce
    .number({ invalid_type_error: "Longitude harus berupa angka valid" })
    .min(-180, "Longitude minimal -180")
    .max(180, "Longitude maksimal 180"),
  isActive: z.boolean().default(true),
});

export type CategoryFormInput = z.input<typeof categorySchema>;
export type DistrictFormInput = z.input<typeof districtSchema>;
