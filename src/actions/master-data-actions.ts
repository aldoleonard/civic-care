"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import {
  categorySchema,
  districtSchema,
  type CategoryFormInput,
  type DistrictFormInput,
} from "@/lib/validations/master-data";

export interface MasterDataActionResult {
  success: boolean;
  message?: string;
  error?: string;
}

function revalidateMasterDataPaths(): void {
  revalidatePath("/admin/master/categories");
  revalidatePath("/admin/master/districts");
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/audit-logs");
  revalidatePath("/admin/blog");
  revalidatePath("/admin/blog/new");
  revalidatePath("/blog");
  revalidatePath("/warga/lapor");
  revalidatePath("/petugas/queue");
  revalidatePath("/");
}

export async function createCategoryAction(
  values: CategoryFormInput
): Promise<MasterDataActionResult> {
  const actor = await requireRole(["ADMIN"]);

  const parsed = categorySchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Data kategori tidak valid.",
    };
  }

  const { name, slug, domain, description, icon, isActive } = parsed.data;

  const existing = await prisma.category.findFirst({
    where: {
      OR: [{ name }, { slug }],
    },
    select: { name: true, slug: true },
  });

  if (existing) {
    if (existing.name.toLowerCase() === name.toLowerCase()) {
      return {
        success: false,
        error: `Nama kategori "${name}" sudah terdaftar.`,
      };
    }
    return {
      success: false,
      error: `Slug "${slug}" sudah digunakan kategori lain.`,
    };
  }

  await prisma.$transaction(async (tx) => {
    await tx.category.create({
      data: {
        name,
        slug,
        domain,
        description: description ?? null,
        icon,
        isActive,
      },
    });

    await tx.auditLog.create({
      data: {
        entityType: "MASTER_DATA",
        actorId: actor.id,
        action: "MASTER_UPDATED",
        previousState: null,
        newState: "MASTER_UPDATED",
        note: `Menambahkan kategori layanan "${name}" (domain: ${domain}, slug: ${slug}, status: ${isActive ? "Aktif" : "Nonaktif"}).`,
      },
    });
  });

  revalidateMasterDataPaths();
  return {
    success: true,
    message: `Kategori "${name}" berhasil ditambahkan.`,
  };
}

export async function updateCategoryAction(
  id: string,
  values: CategoryFormInput
): Promise<MasterDataActionResult> {
  const actor = await requireRole(["ADMIN"]);

  if (!id || id.trim().length === 0) {
    return { success: false, error: "ID kategori tidak valid." };
  }

  const parsed = categorySchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Data kategori tidak valid.",
    };
  }

  const existing = await prisma.category.findUnique({
    where: { id },
    select: { name: true, slug: true, isActive: true },
  });

  if (!existing) {
    return { success: false, error: "Kategori tidak ditemukan." };
  }

  const { name, slug, domain, description, icon, isActive } = parsed.data;

  const conflict = await prisma.category.findFirst({
    where: {
      id: { not: id },
      OR: [{ name }, { slug }],
    },
    select: { name: true, slug: true },
  });

  if (conflict) {
    if (conflict.name.toLowerCase() === name.toLowerCase()) {
      return {
        success: false,
        error: `Nama kategori "${name}" sudah digunakan.`,
      };
    }
    return {
      success: false,
      error: `Slug "${slug}" sudah digunakan kategori lain.`,
    };
  }

  await prisma.$transaction(async (tx) => {
    await tx.category.update({
      where: { id },
      data: {
        name,
        slug,
        domain,
        description: description ?? null,
        icon,
        isActive,
      },
    });

    await tx.auditLog.create({
      data: {
        entityType: "MASTER_DATA",
        actorId: actor.id,
        action: "MASTER_UPDATED",
        previousState: existing.isActive ? "ACTIVE" : "INACTIVE",
        newState: "MASTER_UPDATED",
        note: `Memperbarui kategori layanan "${existing.name}" → "${name}" (domain: ${domain}, slug: ${slug}).`,
      },
    });
  });

  revalidateMasterDataPaths();
  return {
    success: true,
    message: `Kategori "${name}" berhasil diperbarui.`,
  };
}

export async function toggleCategoryStatusAction(
  id: string,
  isActive: boolean
): Promise<MasterDataActionResult> {
  const actor = await requireRole(["ADMIN"]);

  const category = await prisma.category.findUnique({
    where: { id },
    select: { id: true, name: true, isActive: true },
  });

  if (!category) {
    return { success: false, error: "Kategori tidak ditemukan." };
  }

  await prisma.$transaction(async (tx) => {
    await tx.category.update({
      where: { id },
      data: { isActive },
    });

    await tx.auditLog.create({
      data: {
        entityType: "MASTER_DATA",
        actorId: actor.id,
        action: "MASTER_UPDATED",
        previousState: category.isActive ? "ACTIVE" : "INACTIVE",
        newState: isActive ? "ACTIVE" : "INACTIVE",
        note: `Status kategori penyakit "${category.name}" diubah menjadi ${isActive ? "Aktif" : "Nonaktif"}.`,
      },
    });
  });

  revalidateMasterDataPaths();
  return {
    success: true,
    message: `Kategori "${category.name}" berhasil ${
      isActive ? "diaktifkan" : "dinonaktifkan"
    }.`,
  };
}

export async function createDistrictAction(
  values: DistrictFormInput
): Promise<MasterDataActionResult> {
  const actor = await requireRole(["ADMIN"]);

  const parsed = districtSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Data kecamatan tidak valid.",
    };
  }

  const { name, code, centerLat, centerLng, isActive } = parsed.data;

  const existing = await prisma.district.findFirst({
    where: {
      OR: [{ name }, { code }],
    },
    select: { name: true, code: true },
  });

  if (existing) {
    if (existing.code.toUpperCase() === code.toUpperCase()) {
      return {
        success: false,
        error: `Kode kecamatan "${code}" sudah terdaftar.`,
      };
    }
    return {
      success: false,
      error: `Nama kecamatan "${name}" sudah terdaftar.`,
    };
  }

  await prisma.$transaction(async (tx) => {
    await tx.district.create({
      data: {
        name,
        code,
        centerLat,
        centerLng,
        isActive,
      },
    });

    await tx.auditLog.create({
      data: {
        entityType: "MASTER_DATA",
        actorId: actor.id,
        action: "MASTER_UPDATED",
        previousState: null,
        newState: "MASTER_UPDATED",
        note: `Menambahkan wilayah "${name}" (${code}) di Kabupaten Cirebon pada koordinat (${centerLat.toFixed(4)}, ${centerLng.toFixed(4)}).`,
      },
    });
  });

  revalidateMasterDataPaths();
  return {
    success: true,
    message: `Wilayah "${name}" (${code}) berhasil ditambahkan.`,
  };
}

export async function updateDistrictAction(
  id: string,
  values: DistrictFormInput
): Promise<MasterDataActionResult> {
  const actor = await requireRole(["ADMIN"]);

  if (!id || id.trim().length === 0) {
    return { success: false, error: "ID wilayah tidak valid." };
  }

  const parsed = districtSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Data kecamatan tidak valid.",
    };
  }

  const existing = await prisma.district.findUnique({
    where: { id },
    select: { name: true, code: true, isActive: true },
  });

  if (!existing) {
    return { success: false, error: "Wilayah tidak ditemukan." };
  }

  const { name, code, centerLat, centerLng, isActive } = parsed.data;

  const conflict = await prisma.district.findFirst({
    where: {
      id: { not: id },
      OR: [{ name }, { code }],
    },
    select: { name: true, code: true },
  });

  if (conflict) {
    if (conflict.code.toUpperCase() === code.toUpperCase()) {
      return {
        success: false,
        error: `Kode wilayah "${code}" sudah digunakan wilayah lain.`,
      };
    }
    return {
      success: false,
      error: `Nama wilayah "${name}" sudah digunakan wilayah lain.`,
    };
  }

  await prisma.$transaction(async (tx) => {
    await tx.district.update({
      where: { id },
      data: {
        name,
        code,
        centerLat,
        centerLng,
        isActive,
      },
    });

    await tx.auditLog.create({
      data: {
        entityType: "MASTER_DATA",
        actorId: actor.id,
        action: "MASTER_UPDATED",
        previousState: existing.isActive ? "ACTIVE" : "INACTIVE",
        newState: "MASTER_UPDATED",
        note: `Memperbarui data master wilayah "${existing.name}" (${existing.code}) → "${name}" (${code}).`,
      },
    });
  });

  revalidateMasterDataPaths();
  return {
    success: true,
    message: `Wilayah "${name}" (${code}) berhasil diperbarui.`,
  };
}

export async function toggleDistrictStatusAction(
  id: string,
  isActive: boolean
): Promise<MasterDataActionResult> {
  const actor = await requireRole(["ADMIN"]);

  const district = await prisma.district.findUnique({
    where: { id },
    select: { id: true, name: true, code: true, isActive: true },
  });

  if (!district) {
    return { success: false, error: "Wilayah tidak ditemukan." };
  }

  await prisma.$transaction(async (tx) => {
    await tx.district.update({
      where: { id },
      data: { isActive },
    });

    await tx.auditLog.create({
      data: {
        entityType: "MASTER_DATA",
        actorId: actor.id,
        action: "MASTER_UPDATED",
        previousState: district.isActive ? "ACTIVE" : "INACTIVE",
        newState: isActive ? "ACTIVE" : "INACTIVE",
        note: `Status wilayah "${district.name}" (${district.code}) diubah menjadi ${isActive ? "Aktif" : "Nonaktif"}.`,
      },
    });
  });

  revalidateMasterDataPaths();
  return {
    success: true,
    message: `Wilayah "${district.name}" berhasil ${
      isActive ? "diaktifkan" : "dinonaktifkan"
    }.`,
  };
}
