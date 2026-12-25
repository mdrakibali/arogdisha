import { and, eq, isNull } from "drizzle-orm"

import {
  ambulanceServices,
  bloodBankServices,
  emergencyContacts,
  facilityServices,
  healthcareFacilities,
  informationSources,
  locations,
  medicalTests,
  specialties,
  upazilas,
} from "./schema"
import { SEED_CLINICS } from "./seed-data/clinics.data"
import {
  SEED_AMBULANCES,
  SEED_EMERGENCY_CONTACTS,
} from "./seed-data/contacts.data"
import {
  SEED_BLOOD_BANKS,
  SEED_HOSPITALS,
  SEED_PHARMACIES,
  type SeedFacility,
} from "./seed-data/facilities.data"
import { SEED_LOCAL_CLINICS } from "./seed-data/local-clinics.data"
import { seedMapPoint } from "./seed-data/map-points.data"
import { SEED_MEDICAL_TESTS } from "./seed-data/medical-tests.data"
import { SEED_SPECIALTIES, SEED_UPAZILAS } from "./seed-data/reference.data"
import { SEED_SOURCES } from "./seed-data/sources.data"
import { seedDoctors } from "./seed-doctors"
import { MAIN_HOSPITAL_SLUG } from "./seed-data/main-hospital.data"
import { seedMainHospital } from "./seed-main-hospital"
import {
  PUBLISHED_UNVERIFIED,
  requireId,
  seedId,
  sourceIdOf,
  type SeedTx,
} from "./seed-helpers"

export async function seedReferenceData(tx: SeedTx): Promise<void> {
  await tx.insert(upazilas).values(SEED_UPAZILAS).onConflictDoNothing()
  await tx.insert(specialties).values(SEED_SPECIALTIES).onConflictDoNothing()
  await tx
    .insert(informationSources)
    .values(
      SEED_SOURCES.map(({ key, ...source }) => ({
        ...source,
        id: sourceIdOf(key),
      })),
    )
    .onConflictDoNothing()
  await tx
    .insert(medicalTests)
    .values(
      SEED_MEDICAL_TESTS.map((item) => ({
        ...item,
        governmentRateSourceId:
          item.governmentRateBdt === null
            ? null
            : sourceIdOf("national-user-fees"),
      })),
    )
    .onConflictDoNothing()
}

/** Adds one facility. Returns null when the slug is already taken. */
async function insertFacility(
  tx: SeedTx,
  item: SeedFacility,
  upazilaId: string,
  isPrimary: boolean,
): Promise<string | null> {
  const locationId = seedId("location", item.slug)
  const [existing] = await tx
    .select({ id: healthcareFacilities.id })
    .from(healthcareFacilities)
    .where(
      and(
        eq(healthcareFacilities.slug, item.slug),
        isNull(healthcareFacilities.deletedAt),
      ),
    )
    .limit(1)
  if (existing) return null

  await tx
    .insert(locations)
    .values({
      id: locationId,
      upazilaId,
      address: item.address,
      ...seedMapPoint(item.slug),
    })
    .onConflictDoNothing()
  const [created] = await tx
    .insert(healthcareFacilities)
    .values({
      id: seedId("facility", item.slug),
      slug: item.slug,
      facilityType: item.facilityType,
      name: item.name,
      upazilaId,
      locationId,
      phonePrimary: item.phonePrimary,
      phoneSecondary: item.phoneSecondary,
      email: item.email,
      overview: item.overview,
      openingHours: item.openingHours,
      dghsCode: item.dghsCode,
      licenseNo: item.licenseNo ?? null,
      isPrimary,
      sourceId: sourceIdOf(item.sourceKey),
      ...PUBLISHED_UNVERIFIED,
    })
    .onConflictDoNothing()
    .returning({ id: healthcareFacilities.id })
  return created?.id ?? null
}

/** Returns the ids of the facilities this run added. */
async function seedFacilities(
  tx: SeedTx,
  upazilaIds: Map<string, string>,
): Promise<Set<string>> {
  const added = new Set<string>()
  const [currentPrimary] = await tx
    .select({ id: healthcareFacilities.id })
    .from(healthcareFacilities)
    .where(
      and(
        eq(healthcareFacilities.isPrimary, true),
        isNull(healthcareFacilities.deletedAt),
      ),
    )
    .limit(1)

  for (const item of [
    ...SEED_HOSPITALS,
    ...SEED_CLINICS,
    ...SEED_LOCAL_CLINICS,
    ...SEED_BLOOD_BANKS,
    ...SEED_PHARMACIES,
  ]) {
    const facilityId = await insertFacility(
      tx,
      item,
      requireId(upazilaIds, item.upazilaSlug),
      item.isPrimary && !currentPrimary,
    )
    if (!facilityId) continue
    added.add(facilityId)
    if (item.services.length === 0) continue

    await tx.insert(facilityServices).values(
      item.services.map((label, index) => ({
        facilityId,
        serviceKey: `service-${index + 1}`,
        label,
      })),
    )
    if (item.facilityType === "blood_bank") {
      await tx.insert(bloodBankServices).values(
        item.services.map((serviceName) => ({
          id: seedId("blood-bank-service", `${item.slug}:${serviceName}`),
          facilityId,
          serviceName,
          sourceId: sourceIdOf(item.sourceKey),
        })),
      )
    }
  }
  return added
}

async function seedContacts(tx: SeedTx, upazilaIds: Map<string, string>) {
  const known = await tx
    .select({ phone: emergencyContacts.phone })
    .from(emergencyContacts)
    .where(isNull(emergencyContacts.deletedAt))
  const knownPhones = new Set(known.map(({ phone }) => phone))

  for (const {
    upazilaSlug,
    sourceKey,
    ...contact
  } of SEED_EMERGENCY_CONTACTS) {
    if (knownPhones.has(contact.phone)) continue
    await tx
      .insert(emergencyContacts)
      .values({
        ...contact,
        id: seedId("emergency", contact.phone),
        upazilaId: upazilaSlug ? requireId(upazilaIds, upazilaSlug) : null,
        sourceId: sourceIdOf(sourceKey),
      })
      .onConflictDoNothing()
  }

  for (const { upazilaSlug, sourceKey, ...ambulance } of SEED_AMBULANCES) {
    await tx
      .insert(ambulanceServices)
      .values({
        ...ambulance,
        id: seedId("ambulance", ambulance.slug),
        upazilaId: requireId(upazilaIds, upazilaSlug),
        sourceId: sourceIdOf(sourceKey),
        ...PUBLISHED_UNVERIFIED,
      })
      .onConflictDoNothing()
  }
}

/**
 * Adds the sourced Thakurgaon directory. It never changes or removes an
 * existing row, so an admin's edits and deletions survive a rerun.
 */
export async function seedDirectory(tx: SeedTx): Promise<void> {
  const rows = await tx
    .select({ id: upazilas.id, slug: upazilas.slug })
    .from(upazilas)
  const upazilaIds = new Map(rows.map(({ id, slug }) => [slug, id]))

  const added = await seedFacilities(tx, upazilaIds)
  const mainHospitalId = seedId("facility", MAIN_HOSPITAL_SLUG)
  if (added.has(mainHospitalId)) await seedMainHospital(tx, mainHospitalId)
  await seedDoctors(tx, upazilaIds)
  await seedContacts(tx, upazilaIds)
}
