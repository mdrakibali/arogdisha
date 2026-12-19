import { and, eq, sql, type SQLWrapper } from "drizzle-orm"

import type { Database } from "../../../db"
import {
  ambulanceServices,
  bloodBankServices,
  hospitalFees,
  contributions,
  doctorChambers,
  emergencyContacts,
  healthcareFacilities,
  reviews,
  roleDelegations,
  testPrices,
} from "../../../db/schema"
import {
  activeDelegationFor,
  delegatedScopeFilter,
} from "../../../middleware/authorization"
import type { AuthUser } from "../../../types/env"
import { ApiError } from "../../../utils/apiError"

type ReadDatabase = Pick<Database, "select">
type ReviewActor = Pick<AuthUser, "id" | "role">

export async function assertModerator(
  db: ReadDatabase,
  actor: ReviewActor,
): Promise<void> {
  if (actor.role === "ADMIN" || actor.role === "MODERATOR") return
  const [delegation] = await db
    .select({ id: roleDelegations.id })
    .from(roleDelegations)
    .where(activeDelegationFor(actor.id, "MODERATOR"))
    .limit(1)
  if (!delegation) throw ApiError.forbidden()
}

function doctorUpazila(db: ReadDatabase, targetId: SQLWrapper) {
  // A doctor-wide decision needs unrestricted geography when chambers span upazilas.
  return db
    .select({
      id: sql`case when count(distinct ${doctorChambers.upazilaId}) = 1 then min(${doctorChambers.upazilaId}::text)::uuid end`,
    })
    .from(doctorChambers)
    .where(
      and(
        eq(doctorChambers.doctorId, targetId),
        eq(doctorChambers.isActive, true),
      ),
    )
}

function facilityUpazila(
  db: ReadDatabase,
  targetId: SQLWrapper,
  targetType: SQLWrapper,
) {
  return db
    .select({ id: healthcareFacilities.upazilaId })
    .from(healthcareFacilities)
    .where(
      and(
        eq(healthcareFacilities.id, targetId),
        sql`${healthcareFacilities.facilityType}::text = ${targetType}`,
      ),
    )
}

export function reviewTargetUpazila(db: ReadDatabase) {
  return sql`case when ${reviews.targetType} = 'doctor'
      then (${doctorUpazila(db, reviews.targetId)})
      else (${facilityUpazila(db, reviews.targetId, sql`${reviews.targetType}::text`)}) end`
}

export function reviewScope(db: ReadDatabase, actor: ReviewActor) {
  if (actor.role === "ADMIN" || actor.role === "MODERATOR") return undefined
  return delegatedScopeFilter(db, actor.id, "MODERATOR", {
    upazilaId: reviewTargetUpazila(db),
    category: sql`case when ${reviews.targetType} = 'clinic_diagnostic' then 'clinic' else ${reviews.targetType}::text end`,
  })
}

export function contributionTargetUpazila(db: ReadDatabase) {
  const ambulanceUpazila = db
    .select({ id: ambulanceServices.upazilaId })
    .from(ambulanceServices)
    .where(eq(ambulanceServices.id, contributions.targetEntityId))
  const contactUpazila = db
    .select({ id: emergencyContacts.upazilaId })
    .from(emergencyContacts)
    .where(eq(emergencyContacts.id, contributions.targetEntityId))
  const priceUpazila = db
    .select({ id: healthcareFacilities.upazilaId })
    .from(testPrices)
    .innerJoin(
      healthcareFacilities,
      eq(healthcareFacilities.id, testPrices.facilityId),
    )
    .where(eq(testPrices.id, contributions.targetEntityId))

  const chamberUpazila = db
    .select({ id: doctorChambers.upazilaId })
    .from(doctorChambers)
    .where(eq(doctorChambers.id, contributions.targetEntityId))
  const feeUpazila = (table: typeof hospitalFees | typeof bloodBankServices) =>
    db
      .select({ id: healthcareFacilities.upazilaId })
      .from(table)
      .innerJoin(
        healthcareFacilities,
        eq(healthcareFacilities.id, table.facilityId),
      )
      .where(eq(table.id, contributions.targetEntityId))

  return sql`case ${contributions.targetEntityType}
      when 'doctor' then (${doctorUpazila(db, contributions.targetEntityId)})
      when 'ambulance' then (${ambulanceUpazila})
      when 'emergency_contact' then (${contactUpazila})
      when 'test_price' then (${priceUpazila})
      when 'doctor_chamber' then (${chamberUpazila})
      when 'blood_bank_service' then (${feeUpazila(bloodBankServices)})
      when 'hospital_fee' then (${feeUpazila(hospitalFees)})
      else (${facilityUpazila(db, contributions.targetEntityId, contributions.targetEntityType)}) end`
}

export function contributionScope(db: ReadDatabase, actor: ReviewActor) {
  if (actor.role === "ADMIN" || actor.role === "MODERATOR") return undefined
  return delegatedScopeFilter(db, actor.id, "MODERATOR", {
    upazilaId: contributionTargetUpazila(db),
    category: sql`${contributions.category}::text`,
  })
}
