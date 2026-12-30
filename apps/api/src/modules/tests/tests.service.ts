import type { TestListQuery, TestPricesQuery } from "@arogdisha/contracts"
import {
  and,
  asc,
  desc,
  eq,
  exists,
  ilike,
  isNull,
  or,
  sql,
  type SQL,
} from "drizzle-orm"

import type { Database } from "../../db"
import {
  healthcareFacilities,
  informationSources,
  medicalTests,
  testPrices,
  upazilas,
} from "../../db/schema"
import { ApiError } from "../../utils/apiError"
import { buildPaginationMeta, getPaginationParams } from "../../utils/paginate"
import { normalizeSearchQuery, resolveSortColumn } from "../../utils/query"
import { soundsLike } from "../../utils/sound-match"
import { listedTestName } from "../search/test-spelling"
import { escapeLikePattern } from "../../utils/like"
import { isRecordStale } from "../facilities/facilities.service"
import { publicTestPrice } from "../../utils/public-verified-amount"

const TEST_SORT_COLUMNS = {
  name: medicalTests.name,
  category: medicalTests.category,
} as const

const publicTestFields = {
  id: medicalTests.id,
  slug: medicalTests.slug,
  category: medicalTests.category,
  name: medicalTests.name,
  shortName: medicalTests.shortName,
  governmentRateBdt: medicalTests.governmentRateBdt,
  governmentRateSourceName: informationSources.name,
  governmentRateSourceUrl: informationSources.sourceUrl,
}

export async function listMedicalTests(
  db: Database,
  query: Partial<TestListQuery>,
) {
  const { page, limit, offset } = getPaginationParams(query)
  const search = normalizeSearchQuery(query.q)

  const conditions: SQL[] = [isNull(medicalTests.archivedAt)]
  if (query.category) {
    conditions.push(eq(medicalTests.category, query.category))
  }
  if (search) {
    const pattern = `%${escapeLikePattern(listedTestName(search))}%`
    conditions.push(
      or(
        ilike(medicalTests.name, pattern),
        ilike(medicalTests.shortName, pattern),
        ilike(
          sql`array_to_string(coalesce(${medicalTests.keywords}, '{}'), ' ')`,
          pattern,
        ),
        soundsLike(medicalTests.name, search),
      )!,
    )
  }
  if (query.upazila) {
    conditions.push(
      exists(
        db
          .select({ one: sql`1` })
          .from(testPrices)
          .innerJoin(
            healthcareFacilities,
            eq(testPrices.facilityId, healthcareFacilities.id),
          )
          .innerJoin(upazilas, eq(healthcareFacilities.upazilaId, upazilas.id))
          .where(
            and(
              eq(testPrices.testId, medicalTests.id),
              isNull(testPrices.archivedAt),
              eq(upazilas.slug, query.upazila),
              eq(healthcareFacilities.publicationStatus, "PUBLISHED"),
              isNull(healthcareFacilities.deletedAt),
            ),
          ),
      ),
    )
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined
  const sortCol = resolveSortColumn(query.sort, TEST_SORT_COLUMNS, "name")
  const orderExpr = query.order === "desc" ? desc(sortCol) : asc(sortCol)

  const [countRow] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(medicalTests)
    .where(whereClause)

  const total = countRow?.count ?? 0
  const items = await db
    .select(publicTestFields)
    .from(medicalTests)
    .leftJoin(
      informationSources,
      eq(medicalTests.governmentRateSourceId, informationSources.id),
    )
    .where(whereClause)
    .orderBy(orderExpr, asc(medicalTests.id))
    .limit(limit)
    .offset(offset)

  return { items, meta: buildPaginationMeta(total, page, limit) }
}

export async function getMedicalTestBySlug(db: Database, slug: string) {
  const [test] = await db
    .select(publicTestFields)
    .from(medicalTests)
    .leftJoin(
      informationSources,
      eq(medicalTests.governmentRateSourceId, informationSources.id),
    )
    .where(and(eq(medicalTests.slug, slug), isNull(medicalTests.archivedAt)))
    .limit(1)

  if (!test) {
    throw ApiError.notFound("মেডিকেল টেস্টের তথ্য খুঁজে পাওয়া যায়নি।")
  }
  return test
}

export async function listTestPricesByTestId(
  db: Database,
  testId: string,
  query: Partial<TestPricesQuery>,
) {
  const { page, limit, offset } = getPaginationParams(query)

  const conditions: SQL[] = [
    eq(testPrices.testId, testId),
    isNull(testPrices.archivedAt),
    eq(healthcareFacilities.publicationStatus, "PUBLISHED"),
    isNull(healthcareFacilities.deletedAt),
  ]

  if (query.upazila) {
    conditions.push(eq(upazilas.slug, query.upazila))
  }
  if (query.facilityId) {
    conditions.push(eq(healthcareFacilities.id, query.facilityId))
  }
  if (query.published) {
    conditions.push(sql`${publicTestPrice} IS NOT NULL`)
  }

  const whereClause = and(...conditions)

  const [countRow] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(testPrices)
    .innerJoin(
      healthcareFacilities,
      eq(testPrices.facilityId, healthcareFacilities.id),
    )
    .innerJoin(upazilas, eq(healthcareFacilities.upazilaId, upazilas.id))
    .where(whereClause)

  const total = countRow?.count ?? 0

  const orderClause =
    query.sort === "facility"
      ? query.order === "desc"
        ? desc(healthcareFacilities.name)
        : asc(healthcareFacilities.name)
      : query.order === "desc"
        ? sql`${publicTestPrice} DESC NULLS LAST`
        : sql`${publicTestPrice} ASC NULLS LAST`

  const rows = await db
    .select({
      id: testPrices.id,
      testId: medicalTests.id,
      testName: medicalTests.name,
      facilityId: healthcareFacilities.id,
      facilitySlug: healthcareFacilities.slug,
      facilityName: healthcareFacilities.name,
      facilityType: testPrices.facilityType,
      upazila: upazilas.name,
      method: testPrices.method,
      unit: testPrices.unit,
      priceBdt: publicTestPrice,
      verificationStatus: testPrices.verificationStatus,
      lastVerifiedAt: testPrices.lastVerifiedAt,
      sourceName: informationSources.name,
    })
    .from(testPrices)
    .innerJoin(medicalTests, eq(testPrices.testId, medicalTests.id))
    .innerJoin(
      healthcareFacilities,
      eq(testPrices.facilityId, healthcareFacilities.id),
    )
    .innerJoin(upazilas, eq(healthcareFacilities.upazilaId, upazilas.id))
    .leftJoin(
      informationSources,
      eq(testPrices.sourceId, informationSources.id),
    )
    .where(whereClause)
    .orderBy(orderClause, asc(healthcareFacilities.name), asc(testPrices.id))
    .limit(limit)
    .offset(offset)

  return {
    items: rows.map((row) => ({
      id: row.id,
      testId: row.testId,
      testName: row.testName,
      facilityId: row.facilityId,
      facilitySlug: row.facilitySlug,
      facilityName: row.facilityName,
      facilityType:
        row.facilityType === "hospital"
          ? ("hospital" as const)
          : ("clinic_diagnostic" as const),
      upazila: row.upazila,
      method: row.method ?? null,
      unit: row.unit ?? null,
      priceBdt: row.priceBdt ?? null,
      currency: "BDT" as const,
      verificationStatus: row.verificationStatus,
      sourceName: row.sourceName ?? null,
      lastVerifiedAt: row.lastVerifiedAt?.toISOString() ?? null,
      isStale: isRecordStale(row.lastVerifiedAt),
    })),
    meta: buildPaginationMeta(total, page, limit),
  }
}
