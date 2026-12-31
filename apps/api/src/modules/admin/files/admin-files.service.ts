import { eq, sql } from "drizzle-orm"

import type { Database } from "../../../db"
import {
  auditEvents,
  doctors,
  files,
  healthcareFacilities,
  hospitalVisitorSteps,
} from "../../../db/schema"
import type { Bindings } from "../../../types/env"
import type { FilePurpose } from "../../../types/storage"
import { ApiError } from "../../../utils/apiError"
import { sanitizeUploadedImage } from "../../../utils/image-upload"
import { logger } from "../../../utils/logger"
import { assertSafePdf } from "../../../utils/pdf-upload"
import {
  buildR2ObjectKey,
  deleteR2Object,
  putR2Object,
  registerFileRecord,
  validateR2Upload,
  validateR2UploadContent,
} from "../../../utils/r2"

export async function uploadAdminFile(
  db: Database,
  env: Bindings,
  actorUserId: string,
  file: File,
  purpose: FilePurpose,
) {
  const validated = validateR2Upload(file.type, file.size)
  if (
    validated.mimeType === "application/pdf" &&
    purpose !== "VERIFICATION_EVIDENCE"
  ) {
    throw ApiError.badRequest("PDF কেবল যাচাইকরণ প্রমাণ হিসেবে গ্রহণযোগ্য।")
  }
  if (env.R2_PUBLIC_URL) {
    throw ApiError.serviceUnavailable(
      "ব্যক্তিগত ফাইল সংরক্ষণের ব্যবস্থা কনফিগার করা হয়নি।",
    )
  }

  const buffer = await file.arrayBuffer()
  validateR2UploadContent(validated.mimeType, buffer)
  if (validated.mimeType === "application/pdf") assertSafePdf(buffer)
  const sanitized = sanitizeUploadedImage(validated.mimeType, buffer)
  const objectKey = buildR2ObjectKey(purpose, validated.extension)
  const originalName =
    file.name
      .replace(/[\\/\p{Cc}\p{Cf}]/gu, "_")
      .slice(0, 200)
      .trim() || `upload.${validated.extension}`

  try {
    await putR2Object(env, objectKey, sanitized, validated.mimeType)
  } catch (error) {
    logger.error("R2 upload failed", {
      purpose,
      mimeType: validated.mimeType,
      sizeBytes: sanitized.byteLength,
      reason: error instanceof Error ? error.message : "unknown",
    })
    throw error
  }
  try {
    const created = await db.transaction(async (tx) => {
      const record = await registerFileRecord(tx, {
        uploadedByUserId: actorUserId,
        objectKey,
        originalName,
        mimeType: validated.mimeType,
        sizeBytes: sanitized.byteLength,
        purpose,
      })
      if (!record) throw ApiError.internal("ফাইল মেটাডাটা সংরক্ষণ করা যায়নি।")

      await tx.insert(auditEvents).values({
        actorUserId,
        action: "FILE_UPLOADED",
        entityType: "file",
        entityId: record.id,
      })
      return record
    })

    return {
      id: created.id,
      objectKey: created.objectKey,
      originalName: created.originalName,
      mimeType: created.mimeType,
      sizeBytes: created.sizeBytes,
      purpose: created.purpose,
      createdAt: created.createdAt.toISOString(),
    }
  } catch (error) {
    await deleteR2Object(env, objectKey).catch(() => {
      logger.error("Media upload cleanup failed")
    })
    throw error
  }
}

export async function deleteAdminFile(
  db: Database,
  env: Bindings,
  actorUserId: string,
  id: string,
) {
  if (!env.R2_BUCKET || env.R2_PUBLIC_URL) throw ApiError.serviceUnavailable()
  const objectKey = await db.transaction(async (tx) => {
    const [existing] = await tx
      .select({ objectKey: files.objectKey })
      .from(files)
      .where(eq(files.id, id))
      .for("update")
    if (!existing) throw ApiError.notFound("ফাইল খুঁজে পাওয়া যায়নি।")

    const { rows } = await tx.execute<{ attached: boolean }>(sql`
      select exists (select 1 from ${doctors} where ${doctors.photoFileId} = ${id})
        or exists (select 1 from ${healthcareFacilities} where ${healthcareFacilities.photoFileId} = ${id})
        or exists (select 1 from ${hospitalVisitorSteps} where ${hospitalVisitorSteps.photoFileId} = ${id})
        as attached
    `)
    if (rows[0]?.attached)
      throw ApiError.conflict("ব্যবহৃত ফাইলের সংযোগ সরানোর পর ফাইলটি মুছুন।")

    await tx.delete(files).where(eq(files.id, id))
    await tx.insert(auditEvents).values({
      actorUserId,
      action: "FILE_DELETED",
      entityType: "file",
      entityId: id,
    })
    return existing.objectKey
  })
  await deleteR2Object(env, objectKey).catch(() =>
    logger.error("Media deletion requires reconciliation", {
      fileId: id,
      objectKey,
    }),
  )
  return { id, deleted: true }
}
