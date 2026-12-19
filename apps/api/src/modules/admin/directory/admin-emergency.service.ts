import type {
  AdminAmbulanceInput,
  AdminEmergencyContactInput,
} from "@arogdisha/contracts"
import { generateSlug } from "@arogdisha/utils"
import { eq } from "drizzle-orm"

import type { Database } from "../../../db"
import {
  ambulanceServices,
  auditEvents,
  emergencyContacts,
  locations,
  upazilas,
} from "../../../db/schema"
import { ApiError } from "../../../utils/apiError"

export async function createAdminAmbulance(
  db: Pick<Database, "transaction">,
  actorUserId: string,
  input: AdminAmbulanceInput,
) {
  return db.transaction(async (tx) => {
    const [upz] = await tx
      .select({ id: upazilas.id })
      .from(upazilas)
      .where(eq(upazilas.slug, input.upazilaSlug))
      .limit(1)
    if (!upz) throw ApiError.badRequest("অবৈধ উপজেলা।")

    let locationId: string | null = null
    if (input.address) {
      const [location] = await tx
        .insert(locations)
        .values({
          upazilaId: upz.id,
          address: input.address,
        })
        .returning({ id: locations.id })
      if (!location) throw ApiError.internal("ঠিকানা সংরক্ষণ করা যায়নি।")
      locationId = location.id
    }

    const [created] = await tx
      .insert(ambulanceServices)
      .values({
        slug: generateSlug(input.name, "ambulance"),
        name: input.name,
        upazilaId: upz.id,
        locationId,
        phonePrimary: input.phonePrimary ?? null,
        phoneSecondary: input.phoneSecondary ?? null,
        vehicleType: input.vehicleType ?? null,
        coverageArea: input.coverageArea ?? null,
        publishedFareBdt: input.publishedFareBdt ?? null,
        publicationStatus: input.publicationStatus,
        sourceId: input.sourceId ?? null,
      })
      .returning()

    await tx.insert(auditEvents).values({
      actorUserId,
      action: "AMBULANCE_CREATED",
      entityType: "ambulance",
      entityId: created?.id ?? null,
    })

    return created
  })
}

export async function createAdminEmergencyContact(
  db: Database,
  actorUserId: string,
  input: AdminEmergencyContactInput,
) {
  return db.transaction(async (tx) => {
    let upazilaId: string | null = null
    if (input.upazilaSlug) {
      const [upz] = await tx
        .select({ id: upazilas.id })
        .from(upazilas)
        .where(eq(upazilas.slug, input.upazilaSlug))
        .limit(1)
      if (!upz) throw ApiError.badRequest("অবৈধ উপজেলা।")
      upazilaId = upz.id
    }

    const [created] = await tx
      .insert(emergencyContacts)
      .values({
        upazilaId,
        title: input.title,
        phone: input.phone,
        category: input.category,
        is247: input.is247,
        sourceId: input.sourceId ?? null,
      })
      .returning()

    await tx.insert(auditEvents).values({
      actorUserId,
      action: "EMERGENCY_CONTACT_CREATED",
      entityType: "emergency_contact",
      entityId: created?.id ?? null,
    })

    return created
  })
}
