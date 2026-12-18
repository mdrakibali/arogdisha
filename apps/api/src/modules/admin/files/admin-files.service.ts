import { eq } from "drizzle-orm"

import type { Database } from "../../../db"
import { auditEvents, files } from "../../../db/schema"
import type { Bindings } from "../../../types/env"
import type { FilePurpose } from "../../../types/storage"
import { ApiError } from "../../../utils/apiError"
import { logger } from "../../../utils/logger"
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
  if (purpose === "VERIFICATION_EVIDENCE" && env.R2_PUBLIC_URL) {
    throw ApiError.serviceUnavailable(
      "ব্যক্তিগত প্রমাণ সংরক্ষণের ব্যবস্থা কনফিগার করা হয়নি।",
    )
  }

  const buffer = await file.arrayBuffer()
  validateR2UploadContent(validated.mimeType, buffer)
  const objectKey = buildR2ObjectKey(purpose, validated.extension)
  const originalName =
    file.name
      .replace(/[\\/\p{Cc}\p{Cf}]/gu, "_")
      .slice(0, 200)
      .trim() || `upload.${validated.extension}`

  await putR2Object(env, objectKey, buffer, validated.mimeType)
  try {
    const created = await db.transaction(async (tx) => {
      const record = await registerFileRecord(tx, {
        uploadedByUserId: actorUserId,
        objectKey,
        originalName,
        mimeType: validated.mimeType,
        sizeBytes: validated.sizeBytes,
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
      logger.error("Media upload cleanup failed", { objectKey })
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
  return db.transaction(async (tx) => {
    const [existing] = await tx
      .delete(files)
      .where(eq(files.id, id))
      .returning({ objectKey: files.objectKey })
    if (!existing) throw ApiError.notFound("ফাইল খুঁজে পাওয়া যায়নি।")

    await tx.insert(auditEvents).values({
      actorUserId,
      action: "FILE_DELETED",
      entityType: "file",
      entityId: id,
    })
    await deleteR2Object(env, existing.objectKey)
    return { id, deleted: true }
  })
}
