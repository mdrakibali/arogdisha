import {
  ContributionTargetEntityTypeSchema,
  type ContributionSubmission,
} from "@arogdisha/contracts"
import { and, eq, isNull, not } from "drizzle-orm"

import type { Database } from "../../db"
import {
  ambulanceServices,
  doctors,
  doctorChambers,
  hospitalFees,
  bloodBankServices,
  emergencyContacts,
  healthcareFacilities,
  testPrices,
  type contributions,
} from "../../db/schema"

export type ContributionTarget = NonNullable<
  ContributionSubmission["targetEntityType"]
>

export async function getPublishedTargetVersion(
  db: Pick<Database, "select">,
  target: ContributionTarget,
  id: string,
): Promise<number | undefined> {
  if (target === "doctor") {
    const [row] = await db
      .select({ version: doctors.version })
      .from(doctors)
      .where(
        and(
          eq(doctors.id, id),
          isNull(doctors.deletedAt),
          eq(doctors.publicationStatus, "PUBLISHED"),
          not(doctors.isSample),
        ),
      )
    return row?.version
  }
  if (target === "ambulance") {
    const [row] = await db
      .select({ version: ambulanceServices.version })
      .from(ambulanceServices)
      .where(
        and(
          eq(ambulanceServices.id, id),
          isNull(ambulanceServices.deletedAt),
          eq(ambulanceServices.publicationStatus, "PUBLISHED"),
          not(ambulanceServices.isSample),
        ),
      )
    return row?.version
  }
  if (target === "emergency_contact") {
    const [row] = await db
      .select({ version: emergencyContacts.version })
      .from(emergencyContacts)
      .where(
        and(
          eq(emergencyContacts.id, id),
          isNull(emergencyContacts.deletedAt),
          not(emergencyContacts.isSample),
        ),
      )
    return row?.version
  }
  if (target === "doctor_chamber") {
    const [row] = await db
      .select({ version: doctorChambers.version })
      .from(doctorChambers)
      .innerJoin(doctors, eq(doctorChambers.doctorId, doctors.id))
      .where(
        and(
          eq(doctorChambers.id, id),
          eq(doctorChambers.isActive, true),
          isNull(doctors.deletedAt),
          eq(doctors.publicationStatus, "PUBLISHED"),
          not(doctors.isSample),
        ),
      )
    return row?.version
  }
  if (target === "blood_bank_service" || target === "hospital_fee") {
    const table =
      target === "blood_bank_service" ? bloodBankServices : hospitalFees
    const [row] = await db
      .select({ version: table.version })
      .from(table)
      .innerJoin(
        healthcareFacilities,
        eq(table.facilityId, healthcareFacilities.id),
      )
      .where(
        and(
          eq(table.id, id),
          isNull(healthcareFacilities.deletedAt),
          eq(healthcareFacilities.publicationStatus, "PUBLISHED"),
          not(healthcareFacilities.isSample),
        ),
      )
    return row?.version
  }
  if (target === "test_price") {
    const [row] = await db
      .select({ version: testPrices.version })
      .from(testPrices)
      .innerJoin(
        healthcareFacilities,
        eq(healthcareFacilities.id, testPrices.facilityId),
      )
      .where(
        and(
          eq(testPrices.id, id),
          isNull(testPrices.archivedAt),
          isNull(healthcareFacilities.deletedAt),
          eq(healthcareFacilities.publicationStatus, "PUBLISHED"),
          not(healthcareFacilities.isSample),
        ),
      )
    return row?.version
  }
  const [row] = await db
    .select({ version: healthcareFacilities.version })
    .from(healthcareFacilities)
    .where(
      and(
        eq(healthcareFacilities.id, id),
        eq(healthcareFacilities.facilityType, target),
        isNull(healthcareFacilities.deletedAt),
        eq(healthcareFacilities.publicationStatus, "PUBLISHED"),
        not(healthcareFacilities.isSample),
      ),
    )
  return row?.version
}

export async function currentContributionTargetVersion(
  db: Pick<Database, "select">,
  row: typeof contributions.$inferSelect,
): Promise<number | null> {
  const target = ContributionTargetEntityTypeSchema.safeParse(
    row.targetEntityType,
  )
  if (
    !target.success ||
    !row.targetEntityId ||
    !["DRAFT", "PENDING", "NEEDS_REVISION"].includes(row.status)
  )
    return null
  return (
    (await getPublishedTargetVersion(db, target.data, row.targetEntityId)) ??
    null
  )
}
