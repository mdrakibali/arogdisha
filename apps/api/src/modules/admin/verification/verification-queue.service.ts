import {
  AdminVerificationQueueItemSchema,
  type AdminVerificationQueueQuerySchema,
} from "@arogdisha/contracts"
import { sql } from "drizzle-orm"
import type { z } from "zod"

import type { Database } from "../../../db"
import { delegatedScopeFilter } from "../../../middleware/authorization"
import { ApiError } from "../../../utils/apiError"
import {
  buildPaginationMeta,
  getPaginationParams,
} from "../../../utils/paginate"
import type { DirectoryActor } from "../directory/directory-scope"

const records = sql`
  select 'doctor' as entity_type, id, full_name as name,
    null::uuid as upazila_id, 'doctor' as category,
    verification_status, source_id, last_verified_at, version
    from doctors where deleted_at is null
  union all
  select 'facility', id, name, upazila_id,
    case facility_type when 'hospital' then null when 'clinic_diagnostic' then 'clinic'
      else facility_type::text end,
    verification_status, source_id, last_verified_at, version
    from healthcare_facilities where deleted_at is null
  union all
  select 'ambulance', id, name, upazila_id, 'ambulance',
    verification_status, source_id, last_verified_at, version
    from ambulance_services where deleted_at is null
  union all
  select 'test_price', price.id, test.name || ' — ' || facility.name,
    facility.upazila_id, case price.facility_type when 'clinic_diagnostic' then 'clinic' end,
    price.verification_status, price.source_id, price.last_verified_at, price.version
    from test_prices price
    join healthcare_facilities facility on facility.id = price.facility_id
    join medical_tests test on test.id = price.test_id
    where facility.deleted_at is null
  union all
  select 'emergency_contact', id, title, upazila_id, null,
    verification_status, source_id, last_verified_at, version
    from emergency_contacts where deleted_at is null
  union all
  select 'doctor_chamber', chamber.id, doctor.full_name || ' — ' || chamber.chamber_name,
    chamber.upazila_id, 'doctor', chamber.verification_status, chamber.source_id,
    chamber.last_verified_at, chamber.version
    from doctor_chambers chamber join doctors doctor on doctor.id = chamber.doctor_id
    where chamber.is_active and doctor.deleted_at is null
  union all
  select 'hospital_fee', fee.id, facility.name || ' — ' || fee.service_name,
    facility.upazila_id, null, fee.verification_status, fee.source_id, fee.last_verified_at, fee.version
    from hospital_fees fee join healthcare_facilities facility on facility.id = fee.facility_id
    where facility.deleted_at is null
  union all
  select 'blood_bank_service', service.id, facility.name || ' — ' || service.service_name,
    facility.upazila_id, 'blood_bank', service.verification_status, service.source_id,
    service.last_verified_at, service.version
    from blood_bank_services service join healthcare_facilities facility on facility.id = service.facility_id
    where facility.deleted_at is null
`

export async function listVerificationQueue(
  db: Database,
  actor: DirectoryActor,
  query: z.output<typeof AdminVerificationQueueQuerySchema>,
) {
  if (!["ADMIN", "MODERATOR", "VERIFIER"].includes(actor.role))
    throw ApiError.forbidden()
  const { page, limit, offset } = getPaginationParams(query)
  const scope =
    actor.role === "VERIFIER"
      ? delegatedScopeFilter(db, actor.id, "VERIFIER", {
          upazilaId: sql`record.upazila_id`,
          category: sql`record.category`,
        })
      : sql`true`
  const status = query.verificationStatus
    ? sql`record.verification_status = ${query.verificationStatus}`
    : sql`record.verification_status <> 'VERIFIED'`
  const from = sql`
    from (${records}) record
    left join upazilas area on area.id = record.upazila_id
    where ${scope} and ${status}
      ${query.entityType ? sql`and record.entity_type = ${query.entityType}` : sql.empty()}
      ${query.upazila ? sql`and area.slug = ${query.upazila}` : sql.empty()}
  `
  const { rows: totals } = await db.execute<{ total: number }>(sql`
    select count(*)::int as total ${from}
  `)
  const { rows } = await db.execute<{ lastVerifiedAt: Date | null }>(sql`
    select record.entity_type as "entityType", record.id as "entityId",
      record.name, record.version, area.slug as upazila, record.verification_status as "verificationStatus",
      record.source_id as "sourceId", record.last_verified_at as "lastVerifiedAt",
      (select name from information_sources where id = record.source_id) as "sourceName"
    ${from}
    order by record.entity_type, record.name, record.id
    limit ${limit} offset ${offset}
  `)
  return {
    items: rows.map((row) =>
      AdminVerificationQueueItemSchema.parse({
        ...row,
        lastVerifiedAt: row.lastVerifiedAt?.toISOString() ?? null,
      }),
    ),
    meta: buildPaginationMeta(totals[0]?.total ?? 0, page, limit),
  }
}
