import {
  AdminEmergencyContactItemSchema,
  type AdminEmergencyContactUpdateSchema,
} from "@arogdisha/contracts"
import type { z } from "zod"
import { assertSourceExists, findUpazilaId } from "./admin-directory-guards"
import type {
  AdminAmbulanceInput,
  AdminEmergencyContactInput,
} from "@arogdisha/contracts"
import { generateSlug } from "@arogdisha/utils"
import { and, asc, eq, isNull, sql } from "drizzle-orm"

import type { Database } from "../../../db"
import {
  ambulanceServices,
  auditEvents,
  emergencyContacts,
  locations,
  upazilas,
} from "../../../db/schema"
import { toAdminRecord } from "./admin-response"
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

    if (!created) throw ApiError.internal("অ্যাম্বুলেন্স সংরক্ষণ করা যায়নি।")
    return toAdminRecord(created)
  })
}

export async function createAdminEmergencyContact(
  db: Database,
  actorUserId: string,
  input: AdminEmergencyContactInput,
) {
  return db.transaction(async (tx) => {
    await assertSourceExists(tx, input.sourceId)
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

    if (!created) throw ApiError.internal("যোগাযোগের তথ্য সংরক্ষণ করা যায়নি।")
    return contactItem(created)
  })
}

function contactItem(row: typeof emergencyContacts.$inferSelect) {
  return AdminEmergencyContactItemSchema.parse({
    id: row.id,
    title: row.title,
    phone: row.phone,
    category: row.category,
    is247: row.is247,
    upazilaId: row.upazilaId,
    sourceId: row.sourceId,
    verificationStatus: row.verificationStatus,
    lastVerifiedAt: row.lastVerifiedAt?.toISOString() ?? null,
    version: row.version,
  })
}

export async function listAdminEmergencyContacts(db: Database) {
  const rows = await db
    .select()
    .from(emergencyContacts)
    .where(isNull(emergencyContacts.deletedAt))
    .orderBy(asc(emergencyContacts.title), asc(emergencyContacts.id))
  return rows.map(contactItem)
}

export function updateAdminEmergencyContact(
  db: Database,
  id: string,
  actorUserId: string,
  input: z.output<typeof AdminEmergencyContactUpdateSchema>,
) {
  return db.transaction(async (tx) => {
    const { expectedVersion, upazilaSlug, ...patch } = input
    const [existing] = await tx
      .select({ version: emergencyContacts.version })
      .from(emergencyContacts)
      .where(
        and(eq(emergencyContacts.id, id), isNull(emergencyContacts.deletedAt)),
      )
      .for("update")
    if (!existing) throw ApiError.notFound()
    if (existing.version !== expectedVersion)
      throw ApiError.conflict("যোগাযোগের তথ্য ইতিমধ্যে পরিবর্তিত হয়েছে।")
    await assertSourceExists(tx, patch.sourceId)
    const upazilaId = upazilaSlug
      ? await findUpazilaId(tx, upazilaSlug)
      : upazilaSlug
    const [updated] = await tx
      .update(emergencyContacts)
      .set({
        ...patch,
        upazilaId,
        version: existing.version + 1,
        lastVerifiedAt: null,
        verificationStatus: "NEEDS_REVERIFICATION",
      })
      .where(eq(emergencyContacts.id, id))
      .returning()
    if (!updated) throw ApiError.notFound()
    await tx.insert(auditEvents).values({
      actorUserId,
      entityId: id,
      entityType: "emergency_contact",
      action: "EMERGENCY_CONTACT_UPDATED",
    })
    return contactItem(updated)
  })
}

export function archiveAdminEmergencyContact(
  db: Database,
  id: string,
  actorUserId: string,
) {
  return db.transaction(async (tx) => {
    const [updated] = await tx
      .update(emergencyContacts)
      .set({
        deletedAt: new Date(),
        version: sql`${emergencyContacts.version} + 1`,
      })
      .where(
        and(eq(emergencyContacts.id, id), isNull(emergencyContacts.deletedAt)),
      )
      .returning({ id: emergencyContacts.id })
    if (!updated) throw ApiError.notFound()
    await tx.insert(auditEvents).values({
      actorUserId,
      entityId: id,
      entityType: "emergency_contact",
      action: "EMERGENCY_CONTACT_ARCHIVED",
    })
    return { id, archived: true as const }
  })
}
