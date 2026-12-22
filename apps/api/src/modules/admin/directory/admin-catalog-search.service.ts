import type { AdminCatalogSearchQuerySchema } from "@arogdisha/contracts"
import { and, asc, count, ilike, isNull, or } from "drizzle-orm"
import type { z } from "zod"

import type { Database } from "../../../db"
import { medicalTests, specialties } from "../../../db/schema"
import { containsPattern } from "../../../utils/like"
import {
  buildPaginationMeta,
  getPaginationParams,
} from "../../../utils/paginate"
import { medicalTestFields, specialtyFields } from "./admin-catalog.service"

type Query = z.output<typeof AdminCatalogSearchQuerySchema>

export async function searchAdminSpecialties(db: Database, query: Query) {
  const { page, limit, offset } = getPaginationParams(query)
  const pattern = containsPattern(query.q)
  const where = and(
    isNull(specialties.archivedAt),
    pattern
      ? or(ilike(specialties.name, pattern), ilike(specialties.slug, pattern))
      : undefined,
  )
  const [data, totals] = await Promise.all([
    db
      .select(specialtyFields)
      .from(specialties)
      .where(where)
      .orderBy(asc(specialties.name), asc(specialties.id))
      .limit(limit)
      .offset(offset),
    db.select({ total: count() }).from(specialties).where(where),
  ])
  return { data, meta: buildPaginationMeta(totals[0]?.total ?? 0, page, limit) }
}

export async function searchAdminMedicalTests(db: Database, query: Query) {
  const { page, limit, offset } = getPaginationParams(query)
  const pattern = containsPattern(query.q)
  const where = and(
    isNull(medicalTests.archivedAt),
    pattern
      ? or(
          ilike(medicalTests.name, pattern),
          ilike(medicalTests.slug, pattern),
          ilike(medicalTests.shortName, pattern),
        )
      : undefined,
  )
  const [data, totals] = await Promise.all([
    db
      .select(medicalTestFields)
      .from(medicalTests)
      .where(where)
      .orderBy(asc(medicalTests.name), asc(medicalTests.id))
      .limit(limit)
      .offset(offset),
    db.select({ total: count() }).from(medicalTests).where(where),
  ])
  return { data, meta: buildPaginationMeta(totals[0]?.total ?? 0, page, limit) }
}
