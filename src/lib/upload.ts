import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

export const MAX_UPLOAD_SIZE_BYTES = 2 * 1024 * 1024; // 2MB (2,097,152 bytes)

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];
export type UploadFolder = "reports" | "resolutions";

const MIME_TO_EXTENSION: Record<AllowedImageMimeType, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

export interface SaveUploadSuccess {
  success: true;
  url: string;
  filePath: string;
}

export interface SaveUploadFailure {
  success: false;
  error: string;
}

export type SaveUploadResult = SaveUploadSuccess | SaveUploadFailure;

function isAllowedMimeType(mime: string): mime is AllowedImageMimeType {
  return (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(mime);
}

function verifyImageMagicBytes(
  buffer: Buffer,
  mimeType: AllowedImageMimeType
): boolean {
  if (buffer.length < 12) return false;

  if (mimeType === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }

  if (mimeType === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }

  if (mimeType === "image/webp") {
    const riff = buffer.subarray(0, 4).toString("ascii");
    const webp = buffer.subarray(8, 12).toString("ascii");
    return riff === "RIFF" && webp === "WEBP";
  }

  return false;
}

export async function saveUploadedFile(
  file: File | null | undefined,
  folder: UploadFolder
): Promise<SaveUploadResult> {
  if (!file || !(file instanceof File)) {
    return {
      success: false,
      error: "Berkas foto wajib diunggah.",
    };
  }

  if (file.size <= 0) {
    return {
      success: false,
      error: "Berkas foto kosong atau rusak.",
    };
  }

  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    return {
      success: false,
      error: "Ukuran berkas melebihi batas maksimal 2MB (2.097.152 byte).",
    };
  }

  if (!isAllowedMimeType(file.type)) {
    return {
      success: false,
      error: "Format berkas tidak didukung. Gunakan foto JPG, PNG, atau WEBP.",
    };
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (buffer.length > MAX_UPLOAD_SIZE_BYTES) {
    return {
      success: false,
      error: "Ukuran berkas melebihi batas maksimal 2MB.",
    };
  }

  if (!verifyImageMagicBytes(buffer, file.type)) {
    return {
      success: false,
      error:
        "Konten berkas tidak sesuai dengan format gambar JPG, PNG, atau WEBP yang valid.",
    };
  }

  const ext = MIME_TO_EXTENSION[file.type];
  const sanitizedFileName = `${crypto.randomUUID()}${ext}`;

  const targetDir = path.resolve(process.cwd(), "public", "uploads", folder);
  const resolvedFilePath = path.resolve(targetDir, sanitizedFileName);

  // Path traversal defense-in-depth check
  if (!resolvedFilePath.startsWith(`${targetDir}${path.sep}`)) {
    return {
      success: false,
      error: "Path penyimpanan berkas tidak valid.",
    };
  }

  await fs.mkdir(targetDir, { recursive: true });
  await fs.writeFile(resolvedFilePath, buffer);

  return {
    success: true,
    url: `/uploads/${folder}/${sanitizedFileName}`,
    filePath: resolvedFilePath,
  };
}

export async function removeUploadedFileSafe(filePath: string): Promise<void> {
  try {
    const uploadsRoot = path.resolve(process.cwd(), "public", "uploads");
    const resolved = path.resolve(filePath);
    if (resolved.startsWith(`${uploadsRoot}${path.sep}`)) {
      await fs.unlink(resolved);
    }
  } catch {
    // Ignore cleanup errors if file already removed
  }
}
