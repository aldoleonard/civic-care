import { z } from "zod";
import { Role } from "@prisma/client";

export const createManagedUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Nama lengkap minimal 3 karakter")
    .max(80, "Nama lengkap maksimal 80 karakter"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Format alamat email tidak valid"),
  phone: z
    .string()
    .trim()
    .max(24, "Nomor telepon maksimal 24 karakter")
    .optional()
    .or(z.literal("")),
  role: z.nativeEnum(Role, {
    errorMap: () => ({ message: "Pilih peran pengguna yang valid" }),
  }),
  password: z
    .string()
    .min(8, "Kata sandi minimal 8 karakter")
    .max(72, "Kata sandi maksimal 72 karakter")
    .regex(/[A-Z]/, "Kata sandi wajib mengandung minimal 1 huruf besar")
    .regex(/[a-z]/, "Kata sandi wajib mengandung minimal 1 huruf kecil")
    .regex(/[0-9]/, "Kata sandi wajib mengandung minimal 1 angka"),
});

export type CreateManagedUserInput = z.infer<typeof createManagedUserSchema>;

export const updateUserRoleSchema = z.object({
  userId: z.string().min(1, "ID pengguna tidak valid"),
  role: z.nativeEnum(Role, {
    errorMap: () => ({ message: "Pilih peran pengguna yang valid" }),
  }),
});

export type UpdateUserRoleInput = z.infer<typeof updateUserRoleSchema>;
