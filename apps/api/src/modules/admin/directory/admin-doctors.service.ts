import {
  type AdminDoctorCreateSchema,
  type AdminDoctorUpdate,
  type AdminSpecialtyInput,
} from "@arogdisha/contracts"
import { generateSlug } from "@arogdisha/utils"
import type { z } from "zod"
import { createAdminChamber } from "./admin-chambers.service"
import { and, asc, eq, inArray, isNull, sql } from "drizzle-orm"

import type { Database } from "../../../db"
import {
  auditEvents,
  doctors,
  doctorSpecialties,
  specialties,
} from "../../../db/schema"
import { ApiError } from "../../../utils/apiError"
import { specialtyFields } from "./admin-catalog.service"
import {
  assertDirectoryImage,
  assertSourceExists,
} from "./admin-directory-guards"
import { toAdminRecord } from "./admin-response"

export async function assertActiveSpecialties(
  db: Pick<Database, "select">,
  ids: string[],
) {
  if (!ids.length) return
  const rows = await db
    .select({ id: specialties.id })
    .from(specialties)
    .where(and(inArray(specialties.id, ids), isNull(specialties.archivedAt)))
    .for("share")
  if (rows.length !== ids.length)
    throw ApiError.badRequest("অবৈধ বা পুনরাবৃত্ত বিশেষজ্ঞতা।")
}

export async function createAdminDoctor(
  db: Pick<Database, "transaction">,
  actorUserId: string,
  input: z.output<typeof AdminDoctorCreateSchema>,
) {
  return db.transaction(async (tx) => {
    await assertSourceExists(tx, input.sourceId)
    await assertActiveSpecialties(tx, input.specialtyIds)
    await assertDirectoryImage(tx, input.photoFileId, "DOCTOR_PHOTO")
    const [created] = await tx
      .insert(doctors)
      .values({
        slug: generateSlug(input.fullName, "doctor"),
        fullName: input.fullName,
        degrees: input.degrees,
        bmdcRegistration: input.bmdcRegistration ?? null,
        workplace: input.workplace ?? null,
        sourceId: input.sourceId ?? null,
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

    for (const chamber of input.chambers ?? []) {
      await createAdminChamber(tx, actorUserId, {
        ...chamber,
        doctorId: created.id,
      })
    }
    return toAdminRecord(created)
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
      .for("update")
    if (!existing) throw ApiError.notFound("ডাক্তারের তথ্য খুঁজে পাওয়া যায়নি।")

    if (
      input.expectedVersion !== undefined &&
      input.expectedVersion !== existing.version
    ) {
      throw ApiError.conflict("ডাক্তারের রেকর্ডটি পরিবর্তিত হয়েছে।")
    }
    await assertSourceExists(tx, input.sourceId)
    if (input.photoFileId !== existing.photoFileId)
      await assertDirectoryImage(tx, input.photoFileId, "DOCTOR_PHOTO")
    if (input.specialtyIds)
      await assertActiveSpecialties(tx, input.specialtyIds)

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
        sourceId: input.sourceId,
        publicationStatus:
          input.publicationStatus ?? existing.publicationStatus,
        photoFileId:
          input.photoFileId !== undefined
            ? input.photoFileId
            : existing.photoFileId,
        imageAlt:
          input.imageAlt !== undefined ? input.imageAlt : existing.imageAlt,
        ...(existing.verificationStatus === "VERIFIED" &&
        ((input.fullName !== undefined &&
          input.fullName !== existing.fullName) ||
          (input.degrees !== undefined && input.degrees !== existing.degrees) ||
          (input.bmdcRegistration !== undefined &&
            input.bmdcRegistration !== existing.bmdcRegistration) ||
          (input.workplace !== undefined &&
            input.workplace !== existing.workplace) ||
          (input.sourceId !== undefined &&
            input.sourceId !== existing.sourceId) ||
          input.specialtyIds !== undefined)
          ? {
              verificationStatus: "NEEDS_REVERIFICATION" as const,
              lastVerifiedAt: null,
            }
          : {}),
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

    return toAdminRecord(updated)
  })
}

export async function archiveAdminDoctor(
  db: Database,
  doctorId: string,
  actorUserId: string,
  reason?: string,
) {
  return db.transaction(async (tx) => {
    const [archived] = await tx
      .update(doctors)
      .set({
        publicationStatus: "ARCHIVED",
        deletedAt: new Date(),
        deletedBy: actorUserId,
        version: sql`${doctors.version} + 1`,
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
      ...(reason ? { metadata: { reason } } : {}),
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
      .returning(specialtyFields)

    await tx.insert(auditEvents).values({
      actorUserId,
      action: "SPECIALTY_CREATED",
      entityType: "specialty",
      entityId: created?.id ?? null,
    })

    if (!created) throw ApiError.internal("বিশেষজ্ঞতা তৈরি করা যায়নি।")
    return created
  })
}

export async function listAdminSpecialties(db: Database) {
  return db
    .select(specialtyFields)
    .from(specialties)
    .where(isNull(specialties.archivedAt))
    .orderBy(asc(specialties.name))
}
