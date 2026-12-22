import {
  AdminHospitalSectionsSchema,
  type AdminHospitalSectionsUpdateSchema,
} from "@arogdisha/contracts"
import { and, asc, eq, inArray, isNull } from "drizzle-orm"
import type { z } from "zod"

import type { Database } from "../../../db"
import {
  auditEvents,
  facilityServices,
  files,
  healthcareFacilities,
  hospitalDepartments,
  hospitalFees,
  hospitalVisitorSteps,
  informationSources,
} from "../../../db/schema"
import { ApiError } from "../../../utils/apiError"

const hospital = (id: string) =>
  and(
    eq(healthcareFacilities.id, id),
    eq(healthcareFacilities.facilityType, "hospital"),
    isNull(healthcareFacilities.deletedAt),
  )

export function getHospitalSections(db: Database, facilityId: string) {
  return db.transaction((tx) => readHospitalSections(tx, facilityId), {
    isolationLevel: "repeatable read",
    accessMode: "read only",
  })
}

async function readHospitalSections(
  db: Pick<Database, "select">,
  facilityId: string,
) {
  const [parent] = await db
    .select({ version: healthcareFacilities.version })
    .from(healthcareFacilities)
    .where(hospital(facilityId))
  if (!parent) throw ApiError.notFound()

  const departments = await db
    .select({
      id: hospitalDepartments.id,
      name: hospitalDepartments.name,
      floorOrBuilding: hospitalDepartments.floorOrBuilding,
      opdHours: hospitalDepartments.opdHours,
      sortOrder: hospitalDepartments.sortOrder,
    })
    .from(hospitalDepartments)
    .where(eq(hospitalDepartments.facilityId, facilityId))
    .orderBy(asc(hospitalDepartments.sortOrder), asc(hospitalDepartments.id))
  const services = await db
    .select({
      id: facilityServices.id,
      serviceKey: facilityServices.serviceKey,
      label: facilityServices.label,
    })
    .from(facilityServices)
    .where(eq(facilityServices.facilityId, facilityId))
    .orderBy(asc(facilityServices.label), asc(facilityServices.id))
  const visitorSteps = await db
    .select({
      id: hospitalVisitorSteps.id,
      stepNumber: hospitalVisitorSteps.stepNumber,
      title: hospitalVisitorSteps.title,
      description: hospitalVisitorSteps.description,
      photoFileId: hospitalVisitorSteps.photoFileId,
      imageAlt: hospitalVisitorSteps.imageAlt,
      sortOrder: hospitalVisitorSteps.sortOrder,
    })
    .from(hospitalVisitorSteps)
    .where(eq(hospitalVisitorSteps.facilityId, facilityId))
    .orderBy(
      asc(hospitalVisitorSteps.sortOrder),
      asc(hospitalVisitorSteps.stepNumber),
      asc(hospitalVisitorSteps.id),
    )
  const fees = await db
    .select({
      id: hospitalFees.id,
      serviceName: hospitalFees.serviceName,
      feeBdt: hospitalFees.feeBdt,
      counterLocation: hospitalFees.counterLocation,
      sourceId: hospitalFees.sourceId,
      lastVerifiedAt: hospitalFees.lastVerifiedAt,
    })
    .from(hospitalFees)
    .where(eq(hospitalFees.facilityId, facilityId))
    .orderBy(asc(hospitalFees.serviceName), asc(hospitalFees.id))
  return AdminHospitalSectionsSchema.parse({
    facilityId,
    version: parent.version,
    departments,
    services,
    visitorSteps,
    fees: fees.map((fee) => ({
      ...fee,
      lastVerifiedAt: fee.lastVerifiedAt?.toISOString() ?? null,
    })),
  })
}

export async function updateHospitalSections(
  db: Database,
  facilityId: string,
  actorUserId: string,
  input: z.output<typeof AdminHospitalSectionsUpdateSchema>,
) {
  return db.transaction(async (tx) => {
    const [parent] = await tx
      .select({ version: healthcareFacilities.version })
      .from(healthcareFacilities)
      .where(hospital(facilityId))
      .for("update")
    if (!parent) throw ApiError.notFound()
    if (parent.version !== input.expectedVersion)
      throw ApiError.conflict("হাসপাতালের তথ্য ইতিমধ্যে পরিবর্তিত হয়েছে।")

    const sourceIds = [
      ...new Set(
        input.fees?.flatMap((fee) => (fee.sourceId ? [fee.sourceId] : [])),
      ),
    ]
    if (sourceIds.length) {
      const sources = await tx
        .select({ id: informationSources.id })
        .from(informationSources)
        .where(inArray(informationSources.id, sourceIds))
      if (sources.length !== sourceIds.length)
        throw ApiError.badRequest("অবৈধ তথ্যসূত্র।")
    }
    const photoIds = [
      ...new Set(
        input.visitorSteps?.flatMap((step) =>
          step.photoFileId ? [step.photoFileId] : [],
        ),
      ),
    ]
    if (photoIds.length) {
      const photos = await tx
        .select({ id: files.id })
        .from(files)
        .where(
          and(
            inArray(files.id, photoIds),
            eq(files.purpose, "HOSPITAL_GUIDE_MEDIA"),
          ),
        )
      if (photos.length !== photoIds.length)
        throw ApiError.badRequest("অবৈধ ছবি।")
    }

    const updatedSections = []
    if (input.departments) {
      await tx
        .delete(hospitalDepartments)
        .where(eq(hospitalDepartments.facilityId, facilityId))
      if (input.departments.length)
        await tx
          .insert(hospitalDepartments)
          .values(input.departments.map((row) => ({ ...row, facilityId })))
      updatedSections.push("departments")
    }
    if (input.services) {
      await tx
        .delete(facilityServices)
        .where(eq(facilityServices.facilityId, facilityId))
      if (input.services.length)
        await tx
          .insert(facilityServices)
          .values(input.services.map((row) => ({ ...row, facilityId })))
      updatedSections.push("services")
    }
    if (input.visitorSteps) {
      await tx
        .delete(hospitalVisitorSteps)
        .where(eq(hospitalVisitorSteps.facilityId, facilityId))
      if (input.visitorSteps.length)
        await tx
          .insert(hospitalVisitorSteps)
          .values(input.visitorSteps.map((row) => ({ ...row, facilityId })))
      updatedSections.push("visitorSteps")
    }
    if (input.fees) {
      await tx
        .delete(hospitalFees)
        .where(eq(hospitalFees.facilityId, facilityId))
      if (input.fees.length)
        await tx
          .insert(hospitalFees)
          .values(input.fees.map((row) => ({ ...row, facilityId })))
      updatedSections.push("fees")
    }

    await tx
      .update(healthcareFacilities)
      .set({
        version: parent.version + 1,
        updatedAt: new Date(),
        verificationStatus: "NEEDS_REVERIFICATION",
        lastVerifiedAt: null,
      })
      .where(hospital(facilityId))
    await tx.insert(auditEvents).values({
      actorUserId,
      action: "HOSPITAL_SECTIONS_UPDATED",
      entityType: "healthcare_facility",
      entityId: facilityId,
      metadata: { sections: updatedSections },
    })
    return readHospitalSections(tx, facilityId)
  })
}
