import type { SearchResultItem } from "@arogdisha/contracts"
import { and, asc, desc, eq, exists, ilike, isNull, or, sql } from "drizzle-orm"

import type { Database } from "../../db/client"
import {
  ambulanceServices,
  doctors,
  doctorSpecialties,
  emergencyContacts,
  facilityServices,
  healthcareFacilities,
  hospitalDepartments,
  locations,
  medicalTests,
  specialties,
  testPrices,
  upazilas,
} from "../../db/schema"
import { soundsLike } from "../../utils/sound-match"
import { buildPublishedDoctorWhere } from "../doctors/doctors.repository"
import type { SearchQuery } from "./search.validation"

export async function queryFacilitySearch(
  db: Database,
  options: {
    facilityTypes: (
      "hospital" | "clinic_diagnostic" | "blood_bank" | "pharmacy"
    )[]
    pattern: string
    text: string
    upazila?: string
    limit: number
  },
): Promise<SearchResultItem[]> {
  const conditions = [
    eq(healthcareFacilities.publicationStatus, "PUBLISHED"),
    isNull(healthcareFacilities.deletedAt),
    or(
      ilike(healthcareFacilities.name, options.pattern),
      soundsLike(healthcareFacilities.name, options.text),
      ilike(sql`coalesce(${locations.address}, '')`, options.pattern),
      ilike(healthcareFacilities.slug, options.pattern),
      exists(
        db
          .select({ one: sql`1` })
          .from(hospitalDepartments)
          .where(
            and(
              eq(hospitalDepartments.facilityId, healthcareFacilities.id),
              or(
                ilike(hospitalDepartments.name, options.pattern),
                soundsLike(hospitalDepartments.name, options.text),
              ),
            ),
          ),
      ),
      exists(
        db
          .select({ one: sql`1` })
          .from(facilityServices)
          .where(
            and(
              eq(facilityServices.facilityId, healthcareFacilities.id),
              or(
                ilike(facilityServices.label, options.pattern),
                soundsLike(facilityServices.label, options.text),
              ),
            ),
          ),
      ),
    ),
    options.facilityTypes.length === 1
      ? eq(healthcareFacilities.facilityType, options.facilityTypes[0]!)
      : or(
          ...options.facilityTypes.map((ft) =>
            eq(healthcareFacilities.facilityType, ft),
          ),
        )!,
  ]
  if (options.upazila) conditions.push(eq(upazilas.slug, options.upazila))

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
    .orderBy(
      desc(healthcareFacilities.isPrimary),
      asc(healthcareFacilities.name),
    )
    .limit(options.limit)

  return rows.map((row) => ({
    id: row.id,
    entityType: row.entityType,
    title: row.title,
    subtitle: row.subtitle,
    slug: row.slug,
    upazila: row.upazila,
  }))
}

export async function queryDoctorSearch(
  db: Database,
  options: {
    pattern: string
    text: string
    upazila?: SearchQuery["upazila"]
    limit: number
  },
): Promise<SearchResultItem[]> {
  const where = and(
    buildPublishedDoctorWhere(db, { upazila: options.upazila }),
    or(
      ilike(doctors.fullName, options.pattern),
      soundsLike(doctors.fullName, options.text),
      ilike(doctors.degrees, options.pattern),
      ilike(doctors.slug, options.pattern),
      exists(
        db
          .select({ one: sql`1` })
          .from(doctorSpecialties)
          .innerJoin(
            specialties,
            eq(doctorSpecialties.specialtyId, specialties.id),
          )
          .where(
            and(
              eq(doctorSpecialties.doctorId, doctors.id),
              isNull(specialties.archivedAt),
              or(
                ilike(specialties.name, options.pattern),
                soundsLike(specialties.name, options.text),
                ilike(specialties.slug, options.pattern),
              ),
            ),
          ),
      ),
    ),
  )

  const rows = await db
    .select({
      id: doctors.id,
      title: doctors.fullName,
      subtitle: doctors.degrees,
      slug: doctors.slug,
    })
    .from(doctors)
    .where(where)
    .orderBy(asc(doctors.fullName))
    .limit(options.limit)

  return rows.map((row) => ({
    id: row.id,
    entityType: "doctor",
    title: row.title,
    subtitle: row.subtitle,
    slug: row.slug,
    upazila: options.upazila ?? null,
  }))
}

export async function queryTestSearch(
  db: Database,
  options: { pattern: string; text: string; upazila?: string; limit: number },
): Promise<SearchResultItem[]> {
  const upazila = options.upazila
  const localOffering = upazila
    ? exists(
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
              eq(upazilas.slug, upazila),
              eq(healthcareFacilities.publicationStatus, "PUBLISHED"),
              isNull(healthcareFacilities.deletedAt),
            ),
          ),
      )
    : undefined
  const rows = await db
    .select({
      id: medicalTests.id,
      title: medicalTests.name,
      subtitle: medicalTests.shortName,
      slug: medicalTests.slug,
    })
    .from(medicalTests)
    .where(
      and(
        localOffering,
        isNull(medicalTests.archivedAt),
        or(
          ilike(medicalTests.name, options.pattern),
          soundsLike(medicalTests.name, options.text),
          ilike(sql`coalesce(${medicalTests.shortName}, '')`, options.pattern),
          ilike(medicalTests.slug, options.pattern),
          ilike(
            sql`array_to_string(${medicalTests.keywords}, ' ')`,
            options.pattern,
          ),
        ),
      ),
    )
    .orderBy(asc(medicalTests.name))
    .limit(options.limit)

  return rows.map((row) => ({
    id: row.id,
    entityType: "test",
    title: row.title,
    subtitle: row.subtitle,
    slug: row.slug,
    upazila: upazila ?? null,
  }))
}

export async function queryAmbulanceSearch(
  db: Database,
  options: { pattern: string; text: string; upazila?: string; limit: number },
): Promise<SearchResultItem[]> {
  const conditions = [
    eq(ambulanceServices.publicationStatus, "PUBLISHED"),
    isNull(ambulanceServices.deletedAt),
    or(
      ilike(ambulanceServices.name, options.pattern),
      soundsLike(ambulanceServices.name, options.text),
      soundsLike(ambulanceServices.coverageArea, options.text),
      ilike(
        sql`coalesce(${ambulanceServices.coverageArea}, '')`,
        options.pattern,
      ),
      ilike(ambulanceServices.slug, options.pattern),
    ),
  ]
  if (options.upazila) conditions.push(eq(upazilas.slug, options.upazila))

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
    .where(and(...conditions))
    .orderBy(asc(ambulanceServices.name))
    .limit(options.limit)

  return rows.map((row) => ({
    id: row.id,
    entityType: "ambulance",
    title: row.title,
    subtitle: row.subtitle,
    slug: row.slug,
    upazila: row.upazila,
  }))
}

export async function queryEmergencySearch(
  db: Database,
  options: { pattern: string; text: string; upazila?: string; limit: number },
): Promise<SearchResultItem[]> {
  const conditions = [
    isNull(emergencyContacts.deletedAt),
    or(
      ilike(emergencyContacts.title, options.pattern),
      soundsLike(emergencyContacts.title, options.text),
      ilike(emergencyContacts.phone, options.pattern),
      ilike(emergencyContacts.category, options.pattern),
    ),
  ]
  if (options.upazila) conditions.push(eq(upazilas.slug, options.upazila))

  const rows = await db
    .select({
      id: emergencyContacts.id,
      title: emergencyContacts.title,
      subtitle: emergencyContacts.phone,
      upazila: upazilas.slug,
    })
    .from(emergencyContacts)
    .leftJoin(upazilas, eq(emergencyContacts.upazilaId, upazilas.id))
    .where(and(...conditions))
    .orderBy(asc(emergencyContacts.title))
    .limit(options.limit)

  return rows.map((row) => ({
    id: row.id,
    entityType: "emergency",
    title: row.title,
    subtitle: row.subtitle,
    slug: row.id,
    upazila: row.upazila ?? null,
  }))
}
