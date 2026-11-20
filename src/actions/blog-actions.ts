"use server";

import { revalidatePath } from "next/cache";
import { BlogStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import { blogPostSchema } from "@/lib/validations/blog";
import {
  saveUploadedFile,
  removeUploadedFileSafe,
} from "@/lib/upload-service";

export interface BlogActionResult {
  success: boolean;
  blogId?: string;
  slug?: string;
  message?: string;
  error?: string;
}

const VALID_BLOG_STATUSES = new Set<string>(Object.values(BlogStatus));

function revalidateBlogPaths(slugs: string[], blogId?: string): void {
  revalidatePath("/");
  revalidatePath("/blog");
  for (const s of slugs) {
    if (s) revalidatePath(`/blog/${s}`);
  }
  revalidatePath("/admin/blog");
  if (blogId) {
    revalidatePath(`/admin/blog/${blogId}/edit`);
  }
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/audit-logs");
}

function getFormString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function getOptionalUploadFile(formData: FormData, key: string): File | null {
  const entry = formData.get(key);
  if (entry instanceof File && entry.size > 0) {
    return entry;
  }
  return null;
}

export async function createBlogPostAction(
  formData: FormData
): Promise<BlogActionResult> {
  const actor = await requireRole(["ADMIN"]);

  const parsed = blogPostSchema.safeParse({
    title: getFormString(formData, "title"),
    slug: getFormString(formData, "slug"),
    excerpt: getFormString(formData, "excerpt"),
    content: getFormString(formData, "content"),
    categoryId: getFormString(formData, "categoryId"),
    status: getFormString(formData, "status") || "DRAFT",
  });

  if (!parsed.success) {
    return {
      success: false,
      error:
        parsed.error.issues[0]?.message ?? "Data buletin kesehatan tidak valid.",
    };
  }

  const { title, slug, excerpt, content, categoryId, status } = parsed.data;

  const existingSlug = await prisma.blogPost.findUnique({
    where: { slug },
    select: { id: true },
  });

  if (existingSlug) {
    return {
      success: false,
      error: `Slug URL "/blog/${slug}" sudah digunakan artikel lain. Gunakan slug yang unik.`,
    };
  }

  if (categoryId) {
    const categoryExists = await prisma.category.findUnique({
      where: { id: categoryId },
      select: { id: true },
    });
    if (!categoryExists) {
      return {
        success: false,
        error: "Kategori penyakit yang dipilih tidak ditemukan.",
      };
    }
  }

  let uploadedUrl: string | null = null;
  let uploadedFilePath: string | null = null;
  const coverFile = getOptionalUploadFile(formData, "coverImage");

  if (coverFile) {
    const uploadResult = await saveUploadedFile(coverFile, "blog");
    if (!uploadResult.success) {
      return {
        success: false,
        error: uploadResult.error,
      };
    }
    uploadedUrl = uploadResult.url;
    uploadedFilePath = uploadResult.filePath;
  }

  try {
    const now = new Date();
    const auditAction =
      status === "PUBLISHED" ? "BLOG_PUBLISHED" : "BLOG_CREATED";
    const auditNote =
      status === "PUBLISHED"
        ? `Buletin kesehatan "${title}" dibuat dan langsung diterbitkan ke portal publik (/blog/${slug}).`
        : `Draf buletin kesehatan "${title}" dibuat (/blog/${slug}).`;

    const created = await prisma.$transaction(async (tx) => {
      const post = await tx.blogPost.create({
        data: {
          title,
          slug,
          excerpt,
          content,
          coverImageUrl: uploadedUrl,
          status,
          categoryId,
          authorId: actor.id,
          publishedAt: status === "PUBLISHED" ? now : null,
        },
        select: { id: true, slug: true },
      });

      await tx.auditLog.create({
        data: {
          entityType: "BLOG_POST",
          blogPostId: post.id,
          actorId: actor.id,
          action: auditAction,
          previousState: null,
          newState: status,
          note: auditNote,
        },
      });

      return post;
    });

    revalidateBlogPaths([created.slug], created.id);

    return {
      success: true,
      blogId: created.id,
      slug: created.slug,
      message:
        status === "PUBLISHED"
          ? "Buletin kesehatan berhasil diterbitkan ke portal publik."
          : "Buletin kesehatan berhasil disimpan sebagai draf.",
    };
  } catch (error) {
    if (uploadedFilePath) {
      await removeUploadedFileSafe(uploadedFilePath);
    }
    console.error("createBlogPostAction error:", error);
    return {
      success: false,
      error: "Terjadi kesalahan saat menyimpan buletin kesehatan.",
    };
  }
}

export async function updateBlogPostAction(
  id: string,
  formData: FormData
): Promise<BlogActionResult> {
  const actor = await requireRole(["ADMIN"]);

  if (!id || id.trim().length === 0) {
    return { success: false, error: "ID buletin tidak valid." };
  }

  const existing = await prisma.blogPost.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      slug: true,
      status: true,
      coverImageUrl: true,
      publishedAt: true,
    },
  });

  if (!existing) {
    return { success: false, error: "Buletin kesehatan tidak ditemukan." };
  }

  const parsed = blogPostSchema.safeParse({
    title: getFormString(formData, "title"),
    slug: getFormString(formData, "slug"),
    excerpt: getFormString(formData, "excerpt"),
    content: getFormString(formData, "content"),
    categoryId: getFormString(formData, "categoryId"),
    status: getFormString(formData, "status") || existing.status,
  });

  if (!parsed.success) {
    return {
      success: false,
      error:
        parsed.error.issues[0]?.message ?? "Data buletin kesehatan tidak valid.",
    };
  }

  const { title, slug, excerpt, content, categoryId, status } = parsed.data;

  const slugConflict = await prisma.blogPost.findFirst({
    where: {
      slug,
      id: { not: id },
    },
    select: { id: true },
  });

  if (slugConflict) {
    return {
      success: false,
      error: `Slug URL "/blog/${slug}" sudah digunakan artikel lain.`,
    };
  }

  if (categoryId) {
    const categoryExists = await prisma.category.findUnique({
      where: { id: categoryId },
      select: { id: true },
    });
    if (!categoryExists) {
      return {
        success: false,
        error: "Kategori penyakit yang dipilih tidak ditemukan.",
      };
    }
  }

  let nextCoverUrl = existing.coverImageUrl;
  let uploadedFilePath: string | null = null;
  const removeCover = getFormString(formData, "removeCover") === "true";
  const coverFile = getOptionalUploadFile(formData, "coverImage");

  if (removeCover) {
    nextCoverUrl = null;
  }

  if (coverFile) {
    const uploadResult = await saveUploadedFile(coverFile, "blog");
    if (!uploadResult.success) {
      return {
        success: false,
        error: uploadResult.error,
      };
    }
    nextCoverUrl = uploadResult.url;
    uploadedFilePath = uploadResult.filePath;
  }

  const nextPublishedAt =
    status === "PUBLISHED"
      ? existing.publishedAt ?? new Date()
      : existing.publishedAt;

  let auditAction = "BLOG_UPDATED";
  if (existing.status !== status) {
    if (status === "PUBLISHED") auditAction = "BLOG_PUBLISHED";
    else if (status === "ARCHIVED") auditAction = "BLOG_ARCHIVED";
  }

  const auditNote =
    existing.status !== status
      ? `Buletin "${title}" diperbarui dengan perubahan status ${existing.status} → ${status} (/blog/${slug}).`
      : `Konten buletin kesehatan "${title}" diperbarui (/blog/${slug}).`;

  try {
    await prisma.$transaction(async (tx) => {
      await tx.blogPost.update({
        where: { id },
        data: {
          title,
          slug,
          excerpt,
          content,
          coverImageUrl: nextCoverUrl,
          status,
          categoryId,
          publishedAt: nextPublishedAt,
        },
      });

      await tx.auditLog.create({
        data: {
          entityType: "BLOG_POST",
          blogPostId: id,
          actorId: actor.id,
          action: auditAction,
          previousState: existing.status,
          newState: status,
          note: auditNote,
        },
      });
    });

    revalidateBlogPaths([existing.slug, slug], id);

    return {
      success: true,
      blogId: id,
      slug,
      message: "Perubahan buletin kesehatan berhasil disimpan.",
    };
  } catch (error) {
    if (uploadedFilePath) {
      await removeUploadedFileSafe(uploadedFilePath);
    }
    console.error("updateBlogPostAction error:", error);
    return {
      success: false,
      error: "Terjadi kesalahan saat memperbarui buletin kesehatan.",
    };
  }
}

export async function transitionBlogStatusAction(
  id: string,
  nextStatus: BlogStatus
): Promise<BlogActionResult> {
  const actor = await requireRole(["ADMIN"]);

  if (!id || !VALID_BLOG_STATUSES.has(nextStatus)) {
    return { success: false, error: "Permintaan perubahan status tidak valid." };
  }

  const existing = await prisma.blogPost.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      slug: true,
      status: true,
      publishedAt: true,
    },
  });

  if (!existing) {
    return { success: false, error: "Buletin kesehatan tidak ditemukan." };
  }

  if (existing.status === nextStatus) {
    return {
      success: false,
      error: "Buletin sudah berada pada status tersebut.",
    };
  }

  const auditAction =
    nextStatus === "PUBLISHED"
      ? "BLOG_PUBLISHED"
      : nextStatus === "ARCHIVED"
        ? "BLOG_ARCHIVED"
        : "BLOG_UPDATED";

  const statusActionLabel =
    nextStatus === "PUBLISHED"
      ? "diterbitkan ke portal publik"
      : nextStatus === "ARCHIVED"
        ? "diarsipkan dari daftar publik"
        : "dikembalikan ke status draf";

  await prisma.$transaction(async (tx) => {
    await tx.blogPost.update({
      where: { id },
      data: {
        status: nextStatus,
        publishedAt:
          nextStatus === "PUBLISHED"
            ? existing.publishedAt ?? new Date()
            : existing.publishedAt,
      },
    });

    await tx.auditLog.create({
      data: {
        entityType: "BLOG_POST",
        blogPostId: id,
        actorId: actor.id,
        action: auditAction,
        previousState: existing.status,
        newState: nextStatus,
        note: `Buletin "${existing.title}" ${statusActionLabel} (${existing.status} → ${nextStatus}).`,
      },
    });
  });

  revalidateBlogPaths([existing.slug], id);

  return {
    success: true,
    blogId: id,
    slug: existing.slug,
    message: `Buletin "${existing.title}" berhasil ${statusActionLabel}.`,
  };
}
