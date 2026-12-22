import {
  and,
  asc,
  desc,
  eq,
  ilike,
  isNull,
  or,
  sql,
  type SQL,
} from "drizzle-orm"

import type { Database } from "../../../db"
import {
  healthcareFacilities,
  medicalTests,
  testPrices,
  upazilas,
} from "../../../db/schema"
import { delegatedScopeFilter } from "../../../middleware/authorization"
import { ApiError } from "../../../utils/apiError"
import {
  buildPaginationMeta,
  getPaginationParams,
} from "../../../utils/paginate"
import { containsPattern } from "../../../utils/like"
import type { DirectoryActor } from "./directory-scope"

function priceScope(db: Database, actor: DirectoryActor) {
  if (actor.role === "ADMIN" || actor.role === "MODERATOR") return undefined
  if (actor.role !== "VERIFIER") throw ApiError.forbidden()
  return delegatedScopeFilter(db, actor.id, "VERIFIER", {
    upazilaId: healthcareFacilities.upazilaId,
    category: sql`CASE WHEN ${healthcareFacilities.facilityType} = 'clinic_diagnostic' THEN 'clinic' END`,
  })
}

const priceFields = {
  id: testPrices.id,
  facilityId: testPrices.facilityId,
  testId: testPrices.testId,
  method: testPrices.method,
  unit: testPrices.unit,
  priceBdt: testPrices.priceBdt,
  sourceId: testPrices.sourceId,
  version: testPrices.version,
  verificationStatus: testPrices.verificationStatus,
  lastVerifiedAt: testPrices.lastVerifiedAt,
  updatedAt: testPrices.updatedAt,
}

type PriceRow = Pick<typeof testPrices.$inferSelect, keyof typeof priceFields>

export function toAdminTestPriceRecord(row: PriceRow) {
  return {
    id: row.id,
    facilityId: row.facilityId,
    testId: row.testId,
    method: row.method,
    unit: row.unit,
    priceBdt: row.priceBdt,
    sourceId: row.sourceId,
    version: row.version,
    verificationStatus: row.verificationStatus,
    lastVerifiedAt: row.lastVerifiedAt?.toISOString() ?? null,
    updatedAt: row.updatedAt.toISOString(),
  }
}

function selectPrices(db: Database, condition: SQL | undefined) {
  return db
    .select({
      ...priceFields,
      facilityName: healthcareFacilities.name,
      testName: medicalTests.name,
      upazila: upazilas.slug,
      archivedAt: testPrices.archivedAt,
    })
    .from(testPrices)
    .innerJoin(
      healthcareFacilities,
      eq(testPrices.facilityId, healthcareFacilities.id),
    )
    .innerJoin(medicalTests, eq(testPrices.testId, medicalTests.id))
    .innerJoin(upazilas, eq(healthcareFacilities.upazilaId, upazilas.id))
    .where(condition)
}

function toAdminTestPriceItem(
  row: PriceRow & {
    facilityName: string
    testName: string
    upazila: string
    archivedAt: Date | null
  },
) {
  return {
    ...toAdminTestPriceRecord(row),
    facilityName: row.facilityName,
    testName: row.testName,
    upazila: row.upazila,
    archivedAt: row.archivedAt?.toISOString() ?? null,
  }
}

export async function listAdminTestPrices(
  db: Database,
  actor: DirectoryActor,
  query: {
    page: number
    limit: number
    testId?: string
    facilityId?: string
    upazila?: string
    q?: string
    verificationStatus?: typeof testPrices.$inferSelect.verificationStatus
  },
) {
  const { page, limit, offset } = getPaginationParams(query)
  const pattern = containsPattern(query.q)
  const condition = and(
    isNull(healthcareFacilities.deletedAt),
    priceScope(db, actor),
    isNull(testPrices.archivedAt),
    query.verificationStatus
      ? eq(testPrices.verificationStatus, query.verificationStatus)
      : undefined,
    query.testId ? eq(testPrices.testId, query.testId) : undefined,
    query.facilityId ? eq(testPrices.facilityId, query.facilityId) : undefined,
    query.upazila ? eq(upazilas.slug, query.upazila) : undefined,
    pattern
      ? or(
          ilike(medicalTests.name, pattern),
          ilike(healthcareFacilities.name, pattern),
        )
      : undefined,
  )
  const items = await selectPrices(db, condition)
    .orderBy(desc(testPrices.updatedAt), asc(testPrices.id))
    .limit(limit)
    .offset(offset)
  const count = await db.$count(
    selectPrices(db, condition).as("visible_test_prices"),
  )
  return {
    items: items.map(toAdminTestPriceItem),
    meta: buildPaginationMeta(count, page, limit),
  }
}

export async function getAdminTestPrice(
  db: Database,
  actor: DirectoryActor,
  id: string,
) {
  const [row] = await selectPrices(
    db,
    and(
      eq(testPrices.id, id),
      isNull(healthcareFacilities.deletedAt),
      priceScope(db, actor),
    ),
  ).limit(1)
  if (!row) throw ApiError.notFound("পরীক্ষার মূল্য রেকর্ডটি খুঁজে পাওয়া যায়নি।")
  return toAdminTestPriceItem(row)
}
