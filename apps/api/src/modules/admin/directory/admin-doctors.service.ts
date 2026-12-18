import type {
  AdminChamberInput,
  AdminDoctorInput,
  AdminDoctorUpdate,
  AdminSpecialtyInput,
} from "@arogdisha/contracts"
import { generateSlug } from "@arogdisha/utils"
import { and, asc, desc, eq, isNull, sql } from "drizzle-orm"

import type { Database } from "../../../db"
import {
  auditEvents,
  doctorChamberSlots,
  doctorChambers,
  doctors,
  doctorSpecialties,
  locations,
  specialties,
  upazilas,
} from "../../../db/schema"
import { ApiError } from "../../../utils/apiError"
import { buildPaginationMeta, getPaginationParams } from "../../../utils/paginate"

export async function listAdminDoctors(
  db: Database,
  query: { page?: number; limit?: number },
) {
  const { page, limit, offset } = getPaginationParams(query)
  const [countRow] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(doctors)
    .where(isNull(doctors.deletedAt))

  const rows = await db
    .select()
    .from(doctors)
    .where(isNull(doctors.deletedAt))
    .orderBy(desc(doctors.updatedAt))
    .limit(limit)
    .offset(offset)

  return {
    items: rows.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    })),
    meta: buildPaginationMeta(countRow?.count ?? 0, page, limit),
  }
}

export async function createAdminDoctor(
  db: Database,
  actorUserId: string,
  input: AdminDoctorInput,
) {
  return db.transaction(async (tx) => {
    const [created] = await tx
      .insert(doctors)
      .values({
        slug: generateSlug(input.fullName, "doctor"),
        fullName: input.fullName,
        degrees: input.degrees,
        bmdcRegistration: input.bmdcRegistration ?? null,
        workplace: input.workplace ?? null,
        publicationStatus: input.publicationStatus,
        photoFileId: input.photoFileId ?? null,
        imageAlt: input.imageAlt ?? null,
        verificationStatus: "PENDING",
      })
      .returning()

    if (!created) throw ApiError.internal("ডাক্তার তৈরি করা যায়নি।")

    if (input.specialtyIds.length > 0) {
      await tx.insert(doctorSpecialties).values(
        input.specialtyIds.map((specialtyId) => ({
          doctorId: created.id,
          specialtyId,
        })),
      )
    }

    await tx.insert(auditEvents).values({
      actorUserId,
      action: "DOCTOR_CREATED",
      entityType: "doctor",
      entityId: created.id,
    })

    return created
  })
}

export async function updateAdminDoctor(
  db: Database,
  doctorId: string,
  actorUserId: string,
  input: AdminDoctorUpdate,
) {
  return db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(doctors)
      .where(and(eq(doctors.id, doctorId), isNull(doctors.deletedAt)))
      .limit(1)
    if (!existing) throw ApiError.notFound("ডাক্তারের তথ্য খুঁজে পাওয়া যায়নি।")

    const [updated] = await tx
      .update(doctors)
      .set({
        fullName: input.fullName ?? existing.fullName,
        degrees: input.degrees ?? existing.degrees,
        bmdcRegistration:
          input.bmdcRegistration !== undefined
            ? input.bmdcRegistration
            : existing.bmdcRegistration,
        workplace:
          input.workplace !== undefined ? input.workplace : existing.workplace,
        publicationStatus: input.publicationStatus ?? existing.publicationStatus,
        photoFileId:
          input.photoFileId !== undefined
            ? input.photoFileId
            : existing.photoFileId,
        imageAlt:
          input.imageAlt !== undefined ? input.imageAlt : existing.imageAlt,
        version: existing.version + 1,
        updatedAt: new Date(),
      })
      .where(eq(doctors.id, doctorId))
      .returning()

    if (input.specialtyIds !== undefined) {
      await tx
        .delete(doctorSpecialties)
        .where(eq(doctorSpecialties.doctorId, doctorId))
      if (input.specialtyIds.length > 0) {
        await tx.insert(doctorSpecialties).values(
          input.specialtyIds.map((specialtyId) => ({
            doctorId,
            specialtyId,
          })),
        )
      }
    }

    await tx.insert(auditEvents).values({
      actorUserId,
      action: "DOCTOR_UPDATED",
      entityType: "doctor",
      entityId: doctorId,
    })

    return updated
  })
}

export async function archiveAdminDoctor(
  db: Database,
  doctorId: string,
  actorUserId: string,
) {
  return db.transaction(async (tx) => {
    const [archived] = await tx
      .update(doctors)
      .set({
        publicationStatus: "ARCHIVED",
        deletedAt: new Date(),
        deletedBy: actorUserId,
        updatedAt: new Date(),
      })
      .where(and(eq(doctors.id, doctorId), isNull(doctors.deletedAt)))
      .returning({ id: doctors.id })

    if (!archived) throw ApiError.notFound("ডাক্তারের তথ্য খুঁজে পাওয়া যায়নি।")

    await tx.insert(auditEvents).values({
      actorUserId,
      action: "DOCTOR_ARCHIVED",
      entityType: "doctor",
      entityId: doctorId,
    })

    return { id: doctorId, archived: true }
  })
}

export async function createAdminSpecialty(
  db: Database,
  actorUserId: string,
  input: AdminSpecialtyInput,
) {
  return db.transaction(async (tx) => {
    const [created] = await tx
      .insert(specialties)
      .values({
        slug: generateSlug(input.name, "specialty"),
        name: input.name,
        iconName: input.iconName ?? null,
        description: input.description ?? null,
      })
      .returning()

    await tx.insert(auditEvents).values({
      actorUserId,
      action: "SPECIALTY_CREATED",
      entityType: "specialty",
      entityId: created?.id ?? null,
    })

    return created
  })
}

export async function createAdminChamber(
  db: Database,
  actorUserId: string,
  input: AdminChamberInput,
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
      const [loc] = await tx
        .insert(locations)
        .values({ upazilaId: upz.id, address: input.address })
        .returning({ id: locations.id })
      locationId = loc?.id ?? null
    }

    const [created] = await tx
      .insert(doctorChambers)
      .values({
        doctorId: input.doctorId,
        facilityId: input.facilityId ?? null,
        chamberName: input.chamberName,
        upazilaId: upz.id,
        locationId,
        serialPhone: input.serialPhone ?? null,
        visitFeeBdt: input.visitFeeBdt ?? null,
        isPrimary: input.isPrimary,
        isActive: input.isActive,
        sourceId: input.sourceId ?? null,
      })
      .returning()

    if (!created) throw ApiError.internal("চেম্বার তৈরি করা যায়নি।")

    if (input.slots.length > 0) {
      await tx.insert(doctorChamberSlots).values(
        input.slots.map((slot) => ({
          chamberId: created.id,
          weekday: slot.weekday,
          startTimeDhaka: slot.startTimeDhaka,
          endTimeDhaka: slot.endTimeDhaka,
          isActive: slot.isActive,
        })),
      )
    }

    await tx.insert(auditEvents).values({
      actorUserId,
      action: "CHAMBER_CREATED",
      entityType: "doctor_chamber",
      entityId: created.id,
    })

    return created
  })
}

export async function listAdminSpecialties(db: Database) {
  return db.select().from(specialties).orderBy(asc(specialties.name))
}
