import type { SearchResultItem } from "@arogdisha/contracts"
import { and, asc, eq, exists, ilike, isNull, or, sql } from "drizzle-orm"

import type { Database } from "../../db/client"
import {
  doctorChambers,
  doctors,
  healthcareFacilities,
  locations,
  medicalTests,
  upazilas,
} from "../../db/schema"
import { normalizeSearchQuery } from "../../utils/query"
import type { SearchQuery } from "./search.validation"

function escapeLike(term: string): string {
  return term.replaceAll("\\", "\\\\").replaceAll("%", "\\%").replaceAll("_", "\\_")
}

export async function searchDirectory(
  db: Database,
  query: SearchQuery,
): Promise<SearchResultItem[]> {
  const normalized = normalizeSearchQuery(query.q)
  if (!normalized) return []

  const pattern = `%${escapeLike(normalized)}%`
  const perGroupLimit = Math.min(query.limit, 10)
  const results: SearchResultItem[] = []

  const shouldSearchHospitals = !query.type || query.type === "hospital"
  const shouldSearchClinics = !query.type || query.type === "clinic_diagnostic"
  const shouldSearchDoctors = !query.type || query.type === "doctor"
  const shouldSearchTests = !query.type || query.type === "test"

  if (shouldSearchHospitals || shouldSearchClinics) {
    const facilityTypes: ("hospital" | "clinic_diagnostic")[] = []
    if (shouldSearchHospitals) facilityTypes.push("hospital")
    if (shouldSearchClinics) facilityTypes.push("clinic_diagnostic")

    const conditions = [
      eq(healthcareFacilities.publicationStatus, "PUBLISHED"),
      isNull(healthcareFacilities.deletedAt),
      or(
        ilike(healthcareFacilities.name, pattern),
        ilike(sql`coalesce(${locations.address}, '')`, pattern),
        ilike(healthcareFacilities.slug, pattern),
      ),
    ]

    if (facilityTypes.length === 1) {
      conditions.push(eq(healthcareFacilities.facilityType, facilityTypes[0]!))
    } else {
      conditions.push(
        or(
          eq(healthcareFacilities.facilityType, "hospital"),
          eq(healthcareFacilities.facilityType, "clinic_diagnostic"),
        )!,
      )
    }

    if (query.upazila) {
      conditions.push(eq(upazilas.slug, query.upazila))
    }

    const rows = await db
      .select({
        id: healthcareFacilities.id,
        entityType: healthcareFacilities.facilityType,
        title: healthcareFacilities.name,
        subtitle: locations.address,
        slug: healthcareFacilities.slug,
        upazila: upazilas.slug,
      })
      .from(healthcareFacilities)
      .innerJoin(upazilas, eq(healthcareFacilities.upazilaId, upazilas.id))
      .leftJoin(locations, eq(healthcareFacilities.locationId, locations.id))
      .where(and(...conditions))
      .orderBy(asc(healthcareFacilities.name))
      .limit(perGroupLimit)

    for (const row of rows) {
      if (row.entityType === "hospital" || row.entityType === "clinic_diagnostic") {
        results.push({
          id: row.id,
          entityType: row.entityType,
          title: row.title,
          subtitle: row.subtitle,
          slug: row.slug,
          upazila: row.upazila,
        })
      }
    }
  }

  if (shouldSearchDoctors) {
    const conditions = [
      eq(doctors.publicationStatus, "PUBLISHED"),
      isNull(doctors.deletedAt),
      or(
        ilike(doctors.fullName, pattern),
        ilike(doctors.degrees, pattern),
        ilike(doctors.slug, pattern),
      ),
    ]

    if (query.upazila) {
      conditions.push(
        exists(
          db
            .select({ id: doctorChambers.id })
            .from(doctorChambers)
            .innerJoin(
              healthcareFacilities,
              eq(doctorChambers.facilityId, healthcareFacilities.id),
            )
            .innerJoin(upazilas, eq(healthcareFacilities.upazilaId, upazilas.id))
            .where(
              and(
                eq(doctorChambers.doctorId, doctors.id),
                eq(doctorChambers.isActive, true),
                eq(upazilas.slug, query.upazila),
              ),
            ),
        ),
      )
    }

    const rows = await db
      .select({
        id: doctors.id,
        title: doctors.fullName,
        subtitle: doctors.degrees,
        slug: doctors.slug,
      })
      .from(doctors)
      .where(and(...conditions))
      .orderBy(asc(doctors.fullName))
      .limit(perGroupLimit)

    for (const row of rows) {
      results.push({
        id: row.id,
        entityType: "doctor",
        title: row.title,
        subtitle: row.subtitle,
        slug: row.slug,
        upazila: query.upazila ?? null,
      })
    }
  }

  if (shouldSearchTests) {
    const rows = await db
      .select({
        id: medicalTests.id,
        title: medicalTests.name,
        subtitle: medicalTests.shortName,
        slug: medicalTests.slug,
      })
      .from(medicalTests)
      .where(
        or(
          ilike(medicalTests.name, pattern),
          ilike(sql`coalesce(${medicalTests.shortName}, '')`, pattern),
          ilike(medicalTests.slug, pattern),
        ),
      )
      .orderBy(asc(medicalTests.name))
      .limit(perGroupLimit)

    for (const row of rows) {
      results.push({
        id: row.id,
        entityType: "test",
        title: row.title,
        subtitle: row.subtitle,
        slug: row.slug,
        upazila: null,
      })
    }
  }

  return results.slice(0, query.limit)
}
