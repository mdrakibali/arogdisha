import type { AdminVerificationInput } from "@arogdisha/contracts"
import { sql } from "drizzle-orm"

import type { Database } from "../../../db"
import { ApiError } from "../../../utils/apiError"
import { assertSourceExists } from "../directory/admin-directory-guards"
import {
  assertDirectoryScope,
  type DirectoryActor,
} from "../directory/directory-scope"

const childTables = {
  doctor_chamber: "doctor_chambers",
  hospital_fee: "hospital_fees",
  blood_bank_service: "blood_bank_services",
} as const

export function isChildVerificationTarget(
  type: AdminVerificationInput["entityType"],
): type is keyof typeof childTables {
  return Object.hasOwn(childTables, type)
}

export async function verifyChildRecord(
  tx: Pick<Database, "execute" | "select">,
  actor: DirectoryActor,
  input: AdminVerificationInput & { entityType: keyof typeof childTables },
  now: Date,
) {
  const chamber = input.entityType === "doctor_chamber"
  const relation = sql.identifier(childTables[input.entityType])
  const parentTable = sql.identifier(
    chamber ? "doctors" : "healthcare_facilities",
  )
  const parentKey = sql.identifier(chamber ? "doctor_id" : "facility_id")
  const active = chamber ? sql`and child.is_active = true` : sql.empty()
  // Use the same parent-first lock order as directory edits.
  const {
    rows: [parent],
  } = await tx.execute<{ id: string }>(sql`
    select parent.id from ${parentTable} parent
    join ${relation} child on parent.id = child.${parentKey}
    where child.id = ${input.entityId} and parent.deleted_at is null ${active}
    for update of parent
  `)
  if (!parent) throw ApiError.notFound()

  const geography = chamber ? sql`child.upazila_id` : sql`parent.upazila_id`
  const {
    rows: [record],
  } = await tx.execute<{
    upazilaId: string
    sourceId: string | null
    version: number
  }>(sql`
    select ${geography} as "upazilaId", child.source_id as "sourceId", child.version
    from ${relation} child
    join ${parentTable} parent on parent.id = child.${parentKey}
    where child.id = ${input.entityId} and parent.id = ${parent.id} ${active}
    for update of child
  `)
  if (!record) throw ApiError.notFound()
  await assertDirectoryScope(tx, actor, {
    upazilaId: record.upazilaId,
    category: chamber
      ? "doctor"
      : input.entityType === "blood_bank_service"
        ? "blood_bank"
        : null,
  })
  if (
    input.expectedVersion !== undefined &&
    input.expectedVersion !== record.version
  )
    throw ApiError.conflict("রেকর্ডটি ইতিমধ্যে পরিবর্তিত হয়েছে।")

  const sourceId =
    input.sourceId === undefined ? record.sourceId : input.sourceId
  if (input.verificationStatus === "VERIFIED" && !sourceId)
    throw ApiError.badRequest("যাচাইকরণের জন্য তথ্যসূত্র নির্বাচন করুন।")
  await assertSourceExists(tx, input.sourceId)

  const updatedAt = chamber
    ? sql`, updated_at = ${now.toISOString()}`
    : sql.empty()
  await tx.execute(sql`
    update ${relation}
    set verification_status = ${input.verificationStatus}, source_id = ${sourceId},
      last_verified_at = ${input.verificationStatus === "VERIFIED" ? now.toISOString() : null},
      version = version + 1 ${updatedAt}
    where id = ${input.entityId}
  `)
  if (!chamber)
    await tx.execute(sql`
    update healthcare_facilities set version = version + 1 where id = ${parent.id}
  `)
  return input.entityId
}
