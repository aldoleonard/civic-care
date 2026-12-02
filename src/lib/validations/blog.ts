import { z } from "zod";

export const BLOG_SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const blogPostSchema = z.object({
  title: z
    .string()
    .trim()
    .min(10, "Judul buletin minimal 10 karakter")
    .max(150, "Judul buletin maksimal 150 karakter"),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "Slug URL minimal 3 karakter")
    .max(120, "Slug URL maksimal 120 karakter")
    .regex(
      BLOG_SLUG_REGEX,
      "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung tunggal (contoh: waspada-dbd-cirebon)"
    ),
  excerpt: z
    .string()
    .trim()
    .min(20, "Ringkasan buletin minimal 20 karakter")
    .max(300, "Ringkasan buletin maksimal 300 karakter"),
  content: z
    .string()
    .trim()
    .min(50, "Konten Markdown buletin minimal 50 karakter")
    .max(20000, "Konten buletin maksimal 20.000 karakter"),
  categoryId: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val && val.length > 0 ? val : null)),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
});

export type BlogPostFormInput = z.input<typeof blogPostSchema>;
export type BlogPostValidated = z.output<typeof blogPostSchema>;

export function slugifyBlogTitle(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 120);
}
