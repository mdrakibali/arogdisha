import type { EmergencyContactItem } from "@arogdisha/contracts"
import { and, asc, desc, eq, isNull, type SQL, sql } from "drizzle-orm"

import type { Database } from "../../db"
import {
  emergencyContacts,
  informationSources,
  upazilas,
} from "../../db/schema"
import { isRecordStale } from "../facilities/facilities.service"

export async function listEmergencyContacts(
  db: Database,
  options?: {
    category?: string
    upazilaSlug?: string
    limit?: number
  },
): Promise<EmergencyContactItem[]> {
  const conditions: SQL[] = [isNull(emergencyContacts.deletedAt)]

  if (options?.category) {
    conditions.push(eq(emergencyContacts.category, options.category))
  }
  if (options?.upazilaSlug) {
    conditions.push(eq(upazilas.slug, options.upazilaSlug))
  }

  const rows = await db
    .select({
      id: emergencyContacts.id,
      upazilaSlug: upazilas.slug,
      upazilaName: upazilas.name,
      title: emergencyContacts.title,
      phone: emergencyContacts.phone,
      category: emergencyContacts.category,
      is247: emergencyContacts.is247,
      sourceName: informationSources.name,
      lastVerifiedAt: emergencyContacts.lastVerifiedAt,
    })
    .from(emergencyContacts)
    .leftJoin(upazilas, eq(emergencyContacts.upazilaId, upazilas.id))
    .leftJoin(
      informationSources,
      eq(emergencyContacts.sourceId, informationSources.id),
    )
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(
      desc(emergencyContacts.is247),
      // National numbers first, so a short list never holds one service only.
      sql`case ${emergencyContacts.category} when 'national_emergency' then 0 when 'national_helpline' then 1 else 2 end`,
      sql`${emergencyContacts.upazilaId} is not null`,
      asc(emergencyContacts.category),
      asc(emergencyContacts.title),
    )
    .limit(options?.limit ?? 100)

  return rows.map((row) => ({
    id: row.id,
    upazilaSlug: row.upazilaSlug ?? null,
    upazilaName: row.upazilaName ?? null,
    title: row.title,
    phone: row.phone,
    category: row.category,
    is247: row.is247,
    sourceName: row.sourceName ?? null,
    lastVerifiedAt: row.lastVerifiedAt?.toISOString() ?? null,
    isStale: isRecordStale(row.lastVerifiedAt),
  }))
}
