import type { SearchResultItem } from "@arogdisha/contracts"
import { and, asc, eq, exists, ilike, isNull, or, sql } from "drizzle-orm"

import type { Database } from "../../db/client"
import {
  ambulanceServices,
  doctorChambers,
  doctors,
  emergencyContacts,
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
  const shouldSearchBloodBanks = !query.type || query.type === "blood_bank"
  const shouldSearchPharmacies = !query.type || query.type === "pharmacy"
  const shouldSearchDoctors = !query.type || query.type === "doctor"
  const shouldSearchTests = !query.type || query.type === "test"
  const shouldSearchAmbulances = !query.type || query.type === "ambulance"
  const shouldSearchEmergency = !query.type || query.type === "emergency"

  if (
    shouldSearchHospitals ||
    shouldSearchClinics ||
    shouldSearchBloodBanks ||
    shouldSearchPharmacies
  ) {
    const facilityTypes: (
      | "hospital"
      | "clinic_diagnostic"
      | "blood_bank"
      | "pharmacy"
    )[] = []
    if (shouldSearchHospitals) facilityTypes.push("hospital")
    if (shouldSearchClinics) facilityTypes.push("clinic_diagnostic")
    if (shouldSearchBloodBanks) facilityTypes.push("blood_bank")
    if (shouldSearchPharmacies) facilityTypes.push("pharmacy")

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
          ...facilityTypes.map((ft) =>
            eq(healthcareFacilities.facilityType, ft),
          ),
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

  if (shouldSearchAmbulances) {
    const ambConditions = [
      eq(ambulanceServices.publicationStatus, "PUBLISHED"),
      isNull(ambulanceServices.deletedAt),
      or(
        ilike(ambulanceServices.name, pattern),
        ilike(sql`coalesce(${ambulanceServices.coverageArea}, '')`, pattern),
        ilike(ambulanceServices.slug, pattern),
      ),
    ]
    if (query.upazila) {
      ambConditions.push(eq(upazilas.slug, query.upazila))
    }

    const rows = await db
      .select({
        id: ambulanceServices.id,
        title: ambulanceServices.name,
        subtitle: ambulanceServices.coverageArea,
        slug: ambulanceServices.slug,
        upazila: upazilas.slug,
      })
      .from(ambulanceServices)
      .innerJoin(upazilas, eq(ambulanceServices.upazilaId, upazilas.id))
      .where(and(...ambConditions))
      .orderBy(asc(ambulanceServices.name))
      .limit(perGroupLimit)

    for (const row of rows) {
      results.push({
        id: row.id,
        entityType: "ambulance",
        title: row.title,
        subtitle: row.subtitle,
        slug: row.slug,
        upazila: row.upazila,
      })
    }
  }

  if (shouldSearchEmergency) {
    const emConditions = [
      or(
        ilike(emergencyContacts.title, pattern),
        ilike(emergencyContacts.phone, pattern),
        ilike(emergencyContacts.category, pattern),
      ),
    ]
    if (query.upazila) {
      emConditions.push(eq(upazilas.slug, query.upazila))
    }

    const rows = await db
      .select({
        id: emergencyContacts.id,
        title: emergencyContacts.title,
        subtitle: emergencyContacts.phone,
        upazila: upazilas.slug,
      })
      .from(emergencyContacts)
      .leftJoin(upazilas, eq(emergencyContacts.upazilaId, upazilas.id))
      .where(and(...emConditions))
      .orderBy(asc(emergencyContacts.title))
      .limit(perGroupLimit)

    for (const row of rows) {
      results.push({
        id: row.id,
        entityType: "emergency",
        title: row.title,
        subtitle: row.subtitle,
        slug: row.id,
        upazila: row.upazila ?? null,
      })
    }
  }

  return results.slice(0, query.limit)
}
