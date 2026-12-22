import { and, eq, isNull, or } from "drizzle-orm"

import type { Database } from "../../db"
import {
  doctors,
  files,
  healthcareFacilities,
  hospitalVisitorSteps,
} from "../../db/schema"

export async function findFileById(db: Database, id: string) {
  const [record] = await db
    .select({
      id: files.id,
      objectKey: files.objectKey,
      originalName: files.originalName,
      mimeType: files.mimeType,
      sizeBytes: files.sizeBytes,
      purpose: files.purpose,
    })
    .from(files)
    .where(eq(files.id, id))
    .limit(1)
  return record
}

export async function findPublishedMediaAttachment(
  db: Database,
  fileId: string,
) {
  const [doctor] = await db
    .select({ id: doctors.id })
    .from(doctors)
    .where(
      and(
        eq(doctors.photoFileId, fileId),
        eq(doctors.publicationStatus, "PUBLISHED"),
        isNull(doctors.deletedAt),
      ),
    )
    .limit(1)
  if (doctor) return true

  const [facility] = await db
    .select({ id: healthcareFacilities.id })
    .from(healthcareFacilities)
    .where(
      and(
        eq(healthcareFacilities.photoFileId, fileId),
        eq(healthcareFacilities.publicationStatus, "PUBLISHED"),
        isNull(healthcareFacilities.deletedAt),
      ),
    )
    .limit(1)
  if (facility) return true

  const [step] = await db
    .select({ id: hospitalVisitorSteps.id })
    .from(hospitalVisitorSteps)
    .innerJoin(
      healthcareFacilities,
      eq(hospitalVisitorSteps.facilityId, healthcareFacilities.id),
    )
    .where(
      and(
        eq(hospitalVisitorSteps.photoFileId, fileId),
        eq(healthcareFacilities.publicationStatus, "PUBLISHED"),
        isNull(healthcareFacilities.deletedAt),
        or(
          eq(healthcareFacilities.facilityType, "hospital"),
          eq(healthcareFacilities.facilityType, "clinic_diagnostic"),
        ),
      ),
    )
    .limit(1)
  return Boolean(step)
}
