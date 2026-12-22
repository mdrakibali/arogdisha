import {
  AdminVerificationQueueItemSchema,
  AdminVerificationHistoryItemSchema,
  type AdminVerificationInput,
  VerificationStatusSchema,
  type AdminVerificationQueueQuerySchema,
} from "@arogdisha/contracts"
import { and, desc, eq, inArray, sql } from "drizzle-orm"
import type { z } from "zod"

import { moderationDecisions } from "../../../db/schema"
import type { Database } from "../../../db"
import { delegatedScopeFilter } from "../../../middleware/authorization"
import { containsPattern } from "../../../utils/like"
import { ApiError } from "../../../utils/apiError"
import {
  buildPaginationMeta,
  getPaginationParams,
} from "../../../utils/paginate"
import type { DirectoryActor } from "../directory/directory-scope"

const records = sql`
  select 'doctor' as entity_type, id, full_name as name,
    null::uuid as upazila_id, 'doctor' as category,
    verification_status, source_id, last_verified_at, version,
    null::text as contact_phone, bmdc_registration as registry_code
    from doctors where deleted_at is null
  union all
  select 'facility', id, name, upazila_id,
    case facility_type when 'hospital' then null when 'clinic_diagnostic' then 'clinic'
      else facility_type::text end,
    verification_status, source_id, last_verified_at, version,
    phone_primary, coalesce(dghs_code, license_no)
    from healthcare_facilities where deleted_at is null
  union all
  select 'ambulance', id, name, upazila_id, 'ambulance',
    verification_status, source_id, last_verified_at, version, phone_primary, null::text
    from ambulance_services where deleted_at is null
  union all
  select 'test_price', price.id, test.name || ' — ' || facility.name,
    facility.upazila_id, case price.facility_type when 'clinic_diagnostic' then 'clinic' end,
    price.verification_status, price.source_id, price.last_verified_at, price.version,
    facility.phone_primary, coalesce(facility.dghs_code, facility.license_no)
    from test_prices price
    join healthcare_facilities facility on facility.id = price.facility_id
    join medical_tests test on test.id = price.test_id
    where facility.deleted_at is null and price.archived_at is null and test.archived_at is null
  union all
  select 'emergency_contact', id, title, upazila_id, null,
    verification_status, source_id, last_verified_at, version, phone, null::text
    from emergency_contacts where deleted_at is null
  union all
  select 'doctor_chamber', chamber.id, doctor.full_name || ' — ' || chamber.chamber_name,
    chamber.upazila_id, 'doctor', chamber.verification_status, chamber.source_id,
    chamber.last_verified_at, chamber.version, chamber.serial_phone, doctor.bmdc_registration
    from doctor_chambers chamber join doctors doctor on doctor.id = chamber.doctor_id
    where chamber.is_active and doctor.deleted_at is null
  union all
  select 'hospital_fee', fee.id, facility.name || ' — ' || fee.service_name,
    facility.upazila_id, null, fee.verification_status, fee.source_id, fee.last_verified_at, fee.version, facility.phone_primary, facility.dghs_code
    from hospital_fees fee join healthcare_facilities facility on facility.id = fee.facility_id
    where facility.deleted_at is null
  union all
  select 'blood_bank_service', service.id, facility.name || ' — ' || service.service_name,
    facility.upazila_id, 'blood_bank', service.verification_status, service.source_id,
    service.last_verified_at, service.version, facility.phone_primary, coalesce(facility.dghs_code, facility.license_no)
    from blood_bank_services service join healthcare_facilities facility on facility.id = service.facility_id
    where facility.deleted_at is null
`

function verificationReadScope(db: Database, actor: DirectoryActor) {
  if (actor.role === "ADMIN" || actor.role === "MODERATOR") return sql`true`
  if (actor.role !== "VERIFIER") throw ApiError.forbidden()
  return delegatedScopeFilter(db, actor.id, "VERIFIER", {
    upazilaId: sql`record.upazila_id`,
    category: sql`record.category`,
  })
}

export async function listVerificationHistory(
  db: Database,
  actor: DirectoryActor,
  entityType: AdminVerificationInput["entityType"],
  entityId: string,
) {
  const { rows } = await db.execute(sql`
    select record.id from (${records}) record where record.entity_type = ${entityType}
      and record.id = ${entityId} and ${verificationReadScope(db, actor)}
  `)
  if (!rows.length) throw ApiError.notFound()
  const decisions = await db
    .select({
      id: moderationDecisions.id,
      verificationStatus: moderationDecisions.decision,
      reason: moderationDecisions.reason,
      createdAt: moderationDecisions.createdAt,
    })
    .from(moderationDecisions)
    .where(
      and(
        eq(moderationDecisions.entityId, entityId),
        eq(moderationDecisions.entityType, entityType),
        inArray(moderationDecisions.decision, VerificationStatusSchema.options),
      ),
    )
    .orderBy(desc(moderationDecisions.createdAt), desc(moderationDecisions.id))
    .limit(50)
  return decisions.map((decision) =>
    AdminVerificationHistoryItemSchema.parse({
      ...decision,
      createdAt: decision.createdAt.toISOString(),
    }),
  )
}

export async function listVerificationQueue(
  db: Database,
  actor: DirectoryActor,
  query: z.output<typeof AdminVerificationQueueQuerySchema>,
) {
  const { page, limit, offset } = getPaginationParams(query)
  const scope = verificationReadScope(db, actor)
  const status = query.verificationStatus
    ? sql`record.verification_status = ${query.verificationStatus}`
    : sql`record.verification_status <> 'VERIFIED'`
  const pattern = containsPattern(query.q)
  const from = sql`
    from (${records}) record
    left join upazilas area on area.id = record.upazila_id
    where ${scope} and ${status}
      ${pattern ? sql`and record.name ilike ${pattern}` : sql.empty()}
      ${query.entityType ? sql`and record.entity_type = ${query.entityType}` : sql.empty()}
      ${query.upazila ? sql`and area.slug = ${query.upazila}` : sql.empty()}
  `
  const { rows: totals } = await db.execute<{ total: number }>(sql`
    select count(*)::int as total ${from}
  `)
  const { rows } = await db.execute<{ lastVerifiedAt: string | null }>(sql`
    select record.entity_type as "entityType", record.id as "entityId",
      record.name, record.version, area.slug as upazila, record.verification_status as "verificationStatus",
      record.source_id as "sourceId", record.last_verified_at as "lastVerifiedAt",
      record.contact_phone as "contactPhone", record.registry_code as "registryCode",
      (select name from information_sources where id = record.source_id) as "sourceName"
    ${from}
    order by record.entity_type, record.name, record.id
    limit ${limit} offset ${offset}
  `)
  return {
    items: rows.map((row) =>
      AdminVerificationQueueItemSchema.parse({
        ...row,
        lastVerifiedAt: row.lastVerifiedAt
          ? new Date(row.lastVerifiedAt).toISOString()
          : null,
      }),
    ),
    meta: buildPaginationMeta(totals[0]?.total ?? 0, page, limit),
  }
}
