import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Format email tidak valid")
    .email("Format email tidak valid")
    .toLowerCase(),
  password: z.string().min(6, "Kata sandi minimal 6 karakter"),
  totpCode: z.string().trim().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Nama lengkap minimal 3 karakter")
      .max(80, "Nama lengkap maksimal 80 karakter"),
    email: z
      .string()
      .trim()
      .min(1, "Format email tidak valid")
      .email("Format email tidak valid")
      .toLowerCase(),
    password: z
      .string()
      .min(8, "Kata sandi minimal 8 karakter")
      .regex(/[A-Z]/, "Harus mengandung minimal 1 huruf besar")
      .regex(/[a-z]/, "Harus mengandung minimal 1 huruf kecil")
      .regex(/[0-9]/, "Harus mengandung minimal 1 angka"),
    confirmPassword: z.string().min(1, "Konfirmasi kata sandi wajib diisi"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Konfirmasi kata sandi tidak cocok",
    path: ["confirmPassword"],
  });

export type RegisterInput = z.infer<typeof registerSchema>;
