import type { Database } from "../../db"
import type { Bindings } from "../../types/env"
import { ApiError } from "../../utils/apiError"
import { getR2Object } from "../../utils/r2"
import { findFileById, findPublishedMediaAttachment } from "./media.repository"

const publicPurposes = new Set([
  "DOCTOR_PHOTO",
  "FACILITY_PHOTO",
  "HOSPITAL_GUIDE_MEDIA",
])

export async function loadPublicMedia(
  db: Database,
  env: Bindings,
  fileId: string,
) {
  if (!env.R2_BUCKET || env.R2_PUBLIC_URL) throw ApiError.notFound()
  const record = await findFileById(db, fileId)
  if (!record || !publicPurposes.has(record.purpose)) throw ApiError.notFound()
  if (!(await findPublishedMediaAttachment(db, fileId)))
    throw ApiError.notFound()
  const object = await getR2Object(env, record.objectKey)
  if (!object) throw ApiError.notFound()
  return { record, object }
}

export async function loadPrivateMedia(
  db: Database,
  env: Bindings,
  fileId: string,
) {
  if (!env.R2_BUCKET || env.R2_PUBLIC_URL)
    throw ApiError.serviceUnavailable(
      "ব্যক্তিগত ফাইল সংরক্ষণের ব্যবস্থা কনফিগার করা হয়নি।",
    )
  const record = await findFileById(db, fileId)
  if (!record) throw ApiError.notFound("ফাইল খুঁজে পাওয়া যায়নি।")
  const object = await getR2Object(env, record.objectKey)
  if (!object) throw ApiError.notFound("ফাইল খুঁজে পাওয়া যায়নি।")
  return { record, object }
}

export function mediaEtag(fileId: string, sizeBytes: number) {
  return `"${fileId}:${sizeBytes}"`
}
