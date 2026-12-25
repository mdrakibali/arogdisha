import { and, asc, eq, isNull } from "drizzle-orm"

import type { Database } from "../../db"
import {
  doctorChambers,
  doctors,
  healthcareFacilities,
  informationSources,
  medicalTests,
  testPrices,
} from "../../db/schema"
import { ApiError } from "../../utils/apiError"
import {
  publicChamberFee,
  publicTestPrice,
} from "../../utils/public-verified-amount"
import {
  getPublishedFacilityBySlugOrId,
  isRecordStale,
  listFacilityServices,
} from "../facilities/facilities.service"

export async function getClinicBySlug(db: Database, slug: string) {
  const facility = await getPublishedFacilityBySlugOrId(
    db,
    { slug },
    "clinic_diagnostic",
  )
  const services = await listFacilityServices(db, facility.id)
  return { ...facility, services }
}

export async function assertPublishedClinicExists(
  db: Database,
  clinicId: string,
) {
  const [row] = await db
    .select({ id: healthcareFacilities.id })
    .from(healthcareFacilities)
    .where(
      and(
        eq(healthcareFacilities.id, clinicId),
        eq(healthcareFacilities.facilityType, "clinic_diagnostic"),
        eq(healthcareFacilities.publicationStatus, "PUBLISHED"),
        isNull(healthcareFacilities.deletedAt),
      ),
    )
    .limit(1)

  if (!row) {
    throw ApiError.notFound("ক্লিনিক বা ডায়াগনস্টিকের তথ্য খুঁজে পাওয়া যায়নি।")
  }
}

export async function listClinicChambers(db: Database, clinicId: string) {
  await assertPublishedClinicExists(db, clinicId)

  const rows = await db
    .select({
      chamberId: doctorChambers.id,
      chamberName: doctorChambers.chamberName,
      serialPhone: doctorChambers.serialPhone,
      visitFeeBdt: publicChamberFee,
      sourceName: informationSources.name,
      lastVerifiedAt: doctorChambers.lastVerifiedAt,
      doctorId: doctors.id,
      doctorSlug: doctors.slug,
      doctorName: doctors.fullName,
      degrees: doctors.degrees,
    })
    .from(doctorChambers)
    .innerJoin(doctors, eq(doctorChambers.doctorId, doctors.id))
    .leftJoin(
      informationSources,
      eq(doctorChambers.sourceId, informationSources.id),
    )
    .where(
      and(
        eq(doctorChambers.facilityId, clinicId),
        eq(doctorChambers.isActive, true),
        eq(doctors.publicationStatus, "PUBLISHED"),
        isNull(doctors.deletedAt),
      ),
    )
    .orderBy(asc(doctors.fullName))

  return rows.map(({ lastVerifiedAt, ...row }) => ({
    ...row,
    lastVerifiedAt: lastVerifiedAt?.toISOString() ?? null,
    isStale: isRecordStale(lastVerifiedAt),
  }))
}

export async function listClinicTestPrices(db: Database, clinicId: string) {
  await assertPublishedClinicExists(db, clinicId)
  return listFacilityTestPrices(db, clinicId)
}

/** Test prices of a published clinic or hospital. The caller checks it. */
export async function listFacilityTestPrices(db: Database, facilityId: string) {
  const rows = await db
    .select({
      id: testPrices.id,
      testId: medicalTests.id,
      testSlug: medicalTests.slug,
      testName: medicalTests.name,
      category: medicalTests.category,
      method: testPrices.method,
      unit: testPrices.unit,
      priceBdt: publicTestPrice,
      verificationStatus: testPrices.verificationStatus,
      lastVerifiedAt: testPrices.lastVerifiedAt,
      sourceName: informationSources.name,
    })
    .from(testPrices)
    .innerJoin(
      medicalTests,
      and(
        eq(testPrices.testId, medicalTests.id),
        isNull(medicalTests.archivedAt),
        isNull(testPrices.archivedAt),
      ),
    )
    .leftJoin(
      informationSources,
      eq(testPrices.sourceId, informationSources.id),
    )
    .where(eq(testPrices.facilityId, facilityId))
    .orderBy(asc(medicalTests.name))

  return rows.map((row) => ({
    ...row,
    priceBdt: row.priceBdt ?? null,
    sourceName: row.sourceName ?? null,
    lastVerifiedAt: row.lastVerifiedAt?.toISOString() ?? null,
    isStale: isRecordStale(row.lastVerifiedAt),
  }))
}
