import { and, eq, isNull } from "drizzle-orm"

import {
  doctorChambers,
  doctorChamberSlots,
  doctors,
  doctorSpecialties,
  healthcareFacilities,
  specialties,
} from "./schema"
import { SEED_CLINIC_DOCTORS } from "./seed-data/clinic-doctors.data"
import { SEED_DOCTORS } from "./seed-data/doctors.data"
import { MAIN_HOSPITAL_SLUG } from "./seed-data/main-hospital.data"
import {
  PUBLISHED_UNVERIFIED,
  requireId,
  seedId,
  sourceIdOf,
  type SeedTx,
} from "./seed-helpers"

/**
 * Adds each doctor with the chambers their clinic publishes. Visit fees stay
 * empty: no public source states them. A doctor whose slug exists is skipped.
 */
export async function seedDoctors(
  tx: SeedTx,
  upazilaIds: Map<string, string>,
): Promise<void> {
  const specialtyRows = await tx
    .select({ id: specialties.id, slug: specialties.slug })
    .from(specialties)
  const specialtyIds = new Map(specialtyRows.map((row) => [row.slug, row.id]))
  const facilityRows = await tx
    .select({
      id: healthcareFacilities.id,
      slug: healthcareFacilities.slug,
      name: healthcareFacilities.name,
    })
    .from(healthcareFacilities)
    .where(isNull(healthcareFacilities.deletedAt))
  const facilities = new Map(facilityRows.map((row) => [row.slug, row]))
  const sadarId = requireId(upazilaIds, "sadar")

  for (const item of [...SEED_DOCTORS, ...SEED_CLINIC_DOCTORS]) {
    const [existing] = await tx
      .select({ id: doctors.id })
      .from(doctors)
      .where(and(eq(doctors.slug, item.slug), isNull(doctors.deletedAt)))
      .limit(1)
    if (existing) continue

    const sourceId = sourceIdOf(item.sourceKey)
    const [doctor] = await tx
      .insert(doctors)
      .values({
        id: seedId("doctor", item.slug),
        slug: item.slug,
        fullName: item.fullName,
        degrees: item.degrees,
        bmdcRegistration: item.bmdcRegistration ?? null,
        workplace: item.workplace,
        sourceId,
        ...PUBLISHED_UNVERIFIED,
      })
      .onConflictDoNothing()
      .returning({ id: doctors.id })
    if (!doctor) continue

    await tx.insert(doctorSpecialties).values({
      doctorId: doctor.id,
      specialtyId: requireId(specialtyIds, item.specialtySlug),
    })

    for (const [index, chamber] of item.chambers.entries()) {
      const chamberId = seedId(
        "chamber",
        `${item.slug}:${chamber.facilitySlug ?? chamber.chamberName}`,
      )
      await tx.insert(doctorChambers).values({
        id: chamberId,
        doctorId: doctor.id,
        facilityId: chamber.facilitySlug
          ? (facilities.get(chamber.facilitySlug)?.id ?? null)
          : null,
        chamberName: chamber.chamberName,
        upazilaId: chamber.upazilaSlug
          ? requireId(upazilaIds, chamber.upazilaSlug)
          : sadarId,
        serialPhone: chamber.serialPhone,
        isPrimary: index === 0,
        sourceId,
      })
      const slots = chamber.hours.flatMap(({ days, start, end }) =>
        days.map((weekday) => ({
          id: seedId("slot", `${chamberId}:${weekday}:${start}`),
          chamberId,
          weekday,
          startTimeDhaka: start,
          endTimeDhaka: end,
        })),
      )
      if (slots.length > 0) await tx.insert(doctorChamberSlots).values(slots)
    }

    // Working at the 250-bed hospital is a posting without a published
    // outdoor schedule, so it is a chamber row with no days or phone.
    const hospital = facilities.get(MAIN_HOSPITAL_SLUG)
    if (item.atMainHospital && hospital) {
      await tx.insert(doctorChambers).values({
        id: seedId("chamber", `${item.slug}:${MAIN_HOSPITAL_SLUG}`),
        doctorId: doctor.id,
        facilityId: hospital.id,
        chamberName: hospital.name,
        upazilaId: sadarId,
        isPrimary: item.chambers.length === 0,
        sourceId: sourceIdOf("officers"),
      })
    }
  }
}
