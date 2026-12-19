import {
  AdminVerificationQueueItemSchema,
  type AdminVerificationQueueQuerySchema,
} from "@arogdisha/contracts"
import { sql } from "drizzle-orm"
import type { z } from "zod"

import type { Database } from "../../../db"
import { delegatedScopeFilter } from "../../../middleware/authorization"
import { ApiError } from "../../../utils/apiError"
import { buildPaginationMeta, getPaginationParams } from "../../../utils/paginate"
import type { DirectoryActor } from "../directory/directory-scope"

const records = sql`
  select 'doctor' as entity_type, id, full_name as name,
    null::uuid as upazila_id, 'doctor' as category,
    verification_status, null::uuid as source_id,
    null::timestamptz as last_verified_at
    from doctors where deleted_at is null
  union all
  select 'facility', id, name, upazila_id,
    case facility_type when 'hospital' then null when 'clinic_diagnostic' then 'clinic'
      else facility_type::text end,
    verification_status, source_id, last_verified_at
    from healthcare_facilities where deleted_at is null
  union all
  select 'ambulance', id, name, upazila_id, 'ambulance',
    verification_status, source_id, last_verified_at
    from ambulance_services where deleted_at is null
  union all
  select 'test_price', price.id, test.name || ' — ' || facility.name,
    facility.upazila_id, case price.facility_type when 'clinic_diagnostic' then 'clinic' end,
    price.verification_status, price.source_id, price.last_verified_at
    from test_prices price
    join healthcare_facilities facility on facility.id = price.facility_id
    join medical_tests test on test.id = price.test_id
    where facility.deleted_at is null
  union all
  select 'emergency_contact', id, title, upazila_id, null,
    case when last_verified_at is null then 'PENDING'::verification_status
      else 'VERIFIED'::verification_status end,
    source_id, last_verified_at
    from emergency_contacts
`

export async function listVerificationQueue(
  db: Database,
  actor: DirectoryActor,
  query: z.output<typeof AdminVerificationQueueQuerySchema>,
) {
  if (!["ADMIN", "MODERATOR", "VERIFIER"].includes(actor.role))
    throw ApiError.forbidden()
  const { page, limit, offset } = getPaginationParams(query)
  const scope = actor.role === "VERIFIER"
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
      record.name, area.slug as upazila, record.verification_status as "verificationStatus",
      record.source_id as "sourceId", record.last_verified_at as "lastVerifiedAt",
      (select name from information_sources where id = record.source_id) as "sourceName"
    ${from}
    order by record.entity_type, record.name, record.id
    limit ${limit} offset ${offset}
  `)
  return {
    items: rows.map((row) => AdminVerificationQueueItemSchema.parse({
      ...row,
      lastVerifiedAt: row.lastVerifiedAt?.toISOString() ?? null,
    })),
    meta: buildPaginationMeta(totals[0]?.total ?? 0, page, limit),
  }
}
