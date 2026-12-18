import { inArray } from "drizzle-orm"

import type { Database } from "../db"
import { files } from "../db/schema"
import type { Bindings } from "../types/env"
import type {
  FileMetadataItem,
  FilePurpose,
  UploadValidationResult,
} from "../types/storage"
import { ApiError } from "./apiError"

export const MAX_R2_UPLOAD_BYTES = 5 * 1024 * 1024 // 5 MB

const ALLOWED_MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
}

export function validateR2Upload(
  mimeType: string,
  sizeBytes: number,
  options?: { allowSvg?: boolean },
): UploadValidationResult {
  const normalizedMime = mimeType.toLowerCase().trim()
  const extension =
    ALLOWED_MIME_TO_EXT[normalizedMime] ??
    (options?.allowSvg && normalizedMime === "image/svg+xml"
      ? "svg"
      : undefined)

  if (!extension) {
    throw ApiError.badRequest(
      options?.allowSvg
        ? "শুধুমাত্র JPG, PNG, WebP, SVG ছবি অথবা PDF ফাইল আপলোড করা যাবে।"
        : "শুধুমাত্র JPG, PNG, WebP ছবি অথবা PDF ফাইল আপলোড করা যাবে।",
    )
  }

  if (sizeBytes <= 0 || sizeBytes > MAX_R2_UPLOAD_BYTES) {
    throw ApiError.badRequest("ফাইলের আকার সর্বোচ্চ ৫ মেগাবাইটের মধ্যে হতে হবে।")
  }

  return { mimeType: normalizedMime, extension, sizeBytes }
}

export function buildR2ObjectKey(
  purpose: FilePurpose,
  extension: string,
): string {
  const datePrefix = new Date().toISOString().slice(0, 7)
  const safeExt = extension.replace(/[^a-z0-9]/gi, "").toLowerCase() || "bin"
  return `${purpose.toLowerCase()}/${datePrefix}/${crypto.randomUUID()}.${safeExt}`
}

export async function putR2Object(
  env: Bindings,
  key: string,
  data: ArrayBuffer | Uint8Array | ReadableStream,
  contentType: string,
): Promise<void> {
  if (!env.R2_BUCKET) {
    throw ApiError.internal("ফাইল স্টোরেজ (R2) কনফিগার করা হয়নি।")
  }

  await env.R2_BUCKET.put(key, data, {
    httpMetadata: { contentType },
  })
}

export async function getR2Object(env: Bindings, key: string) {
  if (!env.R2_BUCKET) {
    throw ApiError.internal("ফাইল স্টোরেজ (R2) কনফিগার করা হয়নি।")
  }
  return env.R2_BUCKET.get(key)
}

export async function deleteR2Object(
  env: Bindings,
  key: string,
): Promise<void> {
  if (!env.R2_BUCKET) {
    throw ApiError.internal("ফাইল স্টোরেজ (R2) কনফিগার করা হয়নি।")
  }
  await env.R2_BUCKET.delete(key)
}

export async function registerFileRecord(
  db: Database,
  input: {
    uploadedByUserId: string
    objectKey: string
    originalName: string
    mimeType: string
    sizeBytes: number
    purpose: FilePurpose
  },
) {
  const [record] = await db
    .insert(files)
    .values({
      uploadedByUserId: input.uploadedByUserId,
      objectKey: input.objectKey,
      originalName: input.originalName,
      mimeType: input.mimeType,
      sizeBytes: input.sizeBytes,
      purpose: input.purpose,
    })
    .returning()

  return record
}

export async function getFilesMetadataByIds(
  db: Database,
  fileIds: string[],
): Promise<FileMetadataItem[]> {
  if (fileIds.length === 0) {
    return []
  }

  return db
    .select({
      id: files.id,
      originalName: files.originalName,
      mimeType: files.mimeType,
      sizeBytes: files.sizeBytes,
      purpose: files.purpose,
    })
    .from(files)
    .where(inArray(files.id, fileIds))
}
