import { and, asc, desc, eq, isNull } from "drizzle-orm"

import type { Database } from "../../db"
import {
  emergencyContacts,
  healthcareFacilities,
  hospitalDepartments,
  hospitalFees,
  hospitalVisitorSteps,
  informationSources,
} from "../../db/schema"
import { ApiError } from "../../utils/apiError"
import { publicMediaPath } from "../../utils/public-media"
import { publicVerifiedAmount } from "../../utils/public-verified-amount"
import {
  getPublishedFacilityBySlugOrId,
  isRecordStale,
  listFacilityServices,
} from "../facilities/facilities.service"

/** Resolves one published hospital: the given slug, or the primary hospital. */
export async function getHospitalRecord(db: Database, slug?: string) {
  const [hospitalRow] = await db
    .select({
      id: healthcareFacilities.id,
      phonePrimary: healthcareFacilities.phonePrimary,
      phoneSecondary: healthcareFacilities.phoneSecondary,
      email: healthcareFacilities.email,
    })
    .from(healthcareFacilities)
    .where(
      and(
        eq(healthcareFacilities.facilityType, "hospital"),
        eq(healthcareFacilities.publicationStatus, "PUBLISHED"),
        isNull(healthcareFacilities.deletedAt),
        slug ? eq(healthcareFacilities.slug, slug) : undefined,
      ),
    )
    .orderBy(
      desc(healthcareFacilities.isPrimary),
      asc(healthcareFacilities.createdAt),
      asc(healthcareFacilities.id),
    )
    .limit(1)

  if (!hospitalRow) {
    throw ApiError.notFound("হাসপাতালের তথ্য পাওয়া যায়নি।")
  }
  return hospitalRow
}

export async function getHospitalProfile(db: Database, slug?: string) {
  const hospitalRow = await getHospitalRecord(db, slug)
  const profile = await getPublishedFacilityBySlugOrId(
    db,
    { id: hospitalRow.id },
    "hospital",
  )

  const visitorSteps = await db
    .select({
      id: hospitalVisitorSteps.id,
      stepNumber: hospitalVisitorSteps.stepNumber,
      title: hospitalVisitorSteps.title,
      description: hospitalVisitorSteps.description,
      imageAlt: hospitalVisitorSteps.imageAlt,
      photoFileId: hospitalVisitorSteps.photoFileId,
      sortOrder: hospitalVisitorSteps.sortOrder,
    })
    .from(hospitalVisitorSteps)
    .where(eq(hospitalVisitorSteps.facilityId, hospitalRow.id))
    .orderBy(
      asc(hospitalVisitorSteps.sortOrder),
      asc(hospitalVisitorSteps.stepNumber),
    )

  return {
    ...profile,
    visitorSteps: visitorSteps.map(({ photoFileId, ...step }) => ({
      ...step,
      imageUrl: publicMediaPath(photoFileId),
    })),
  }
}

export async function listHospitalDepartments(db: Database, slug?: string) {
  const hospital = await getHospitalRecord(db, slug)
  return db
    .select({
      id: hospitalDepartments.id,
      name: hospitalDepartments.name,
      floorOrBuilding: hospitalDepartments.floorOrBuilding,
      opdHours: hospitalDepartments.opdHours,
      sortOrder: hospitalDepartments.sortOrder,
    })
    .from(hospitalDepartments)
    .where(eq(hospitalDepartments.facilityId, hospital.id))
    .orderBy(asc(hospitalDepartments.sortOrder), asc(hospitalDepartments.name))
}

export async function listHospitalServices(db: Database, slug?: string) {
  const hospital = await getHospitalRecord(db, slug)
  return listFacilityServices(db, hospital.id)
}

export async function listHospitalFees(db: Database, slug?: string) {
  const hospital = await getHospitalRecord(db, slug)
  const rows = await db
    .select({
      id: hospitalFees.id,
      serviceName: hospitalFees.serviceName,
      feeBdt: publicVerifiedAmount(
        hospitalFees.feeBdt,
        hospitalFees.sourceId,
        hospitalFees.lastVerifiedAt,
        hospitalFees.verificationStatus,
      ),
      counterLocation: hospitalFees.counterLocation,
      lastVerifiedAt: hospitalFees.lastVerifiedAt,
      sourceName: informationSources.name,
    })
    .from(hospitalFees)
    .leftJoin(
      informationSources,
      eq(hospitalFees.sourceId, informationSources.id),
    )
    .where(eq(hospitalFees.facilityId, hospital.id))
    .orderBy(asc(hospitalFees.serviceName))

  return rows.map((row) => ({
    id: row.id,
    serviceName: row.serviceName,
    feeBdt: row.feeBdt ?? null,
    counterLocation: row.counterLocation ?? null,
    sourceName: row.sourceName ?? null,
    lastVerifiedAt: row.lastVerifiedAt?.toISOString() ?? null,
    isStale: isRecordStale(row.lastVerifiedAt),
  }))
}

export async function listHospitalContacts(db: Database, slug?: string) {
  const hospital = await getHospitalRecord(db, slug)
  const contacts = await db
    .select({
      id: emergencyContacts.id,
      title: emergencyContacts.title,
      phone: emergencyContacts.phone,
      category: emergencyContacts.category,
      is247: emergencyContacts.is247,
    })
    .from(emergencyContacts)
    .where(isNull(emergencyContacts.deletedAt))
    .orderBy(asc(emergencyContacts.title))

  return {
    hospitalPhonePrimary: hospital.phonePrimary,
    hospitalPhoneSecondary: hospital.phoneSecondary,
    hospitalEmail: hospital.email,
    helplines: contacts,
  }
}
