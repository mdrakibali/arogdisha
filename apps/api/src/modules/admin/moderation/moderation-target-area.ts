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
  testPrices,
} from "../../../db/schema"

type ReadDatabase = Pick<Database, "select">

function doctorUpazila(db: ReadDatabase, targetId: SQLWrapper) {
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
