import type {
  AdminMedicalTestItem,
  AdminMedicalTestUpdate,
  AdminSpecialtyItem,
  AdminSpecialtyUpdate,
} from "@arogdisha/contracts"
import { and, eq, isNull } from "drizzle-orm"

import type { Database } from "../../../db"
import { assertAdmin } from "../../../middleware/authorization"
import {
  auditEvents,
  medicalTests,
  specialties,
  testPrices,
} from "../../../db/schema"
import { ApiError } from "../../../utils/apiError"
import { type DirectoryActor } from "./directory-scope"

export const specialtyFields = {
  id: specialties.id,
  slug: specialties.slug,
  name: specialties.name,
  iconName: specialties.iconName,
  description: specialties.description,
}

export const medicalTestFields = {
  id: medicalTests.id,
  slug: medicalTests.slug,
  category: medicalTests.category,
  name: medicalTests.name,
  shortName: medicalTests.shortName,
  keywords: medicalTests.keywords,
}

const specialtyNotFound = "বিশেষজ্ঞতা খুঁজে পাওয়া যায়নি।"
const testNotFound = "পরীক্ষা খুঁজে পাওয়া যায়নি।"

function toSpecialtyItem(
  row: Pick<typeof specialties.$inferSelect, keyof typeof specialtyFields>,
): AdminSpecialtyItem {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    iconName: row.iconName,
    description: row.description,
  }
}

function toTestItem(
  row: Pick<typeof medicalTests.$inferSelect, keyof typeof medicalTestFields>,
): AdminMedicalTestItem {
  return {
    id: row.id,
    slug: row.slug,
    category: row.category,
    name: row.name,
    shortName: row.shortName,
    keywords: row.keywords,
  }
}

export async function getAdminSpecialty(db: Database, id: string) {
  const [row] = await db
    .select(specialtyFields)
    .from(specialties)
    .where(and(eq(specialties.id, id), isNull(specialties.archivedAt)))
    .limit(1)
  if (!row) throw ApiError.notFound(specialtyNotFound)
  return toSpecialtyItem(row)
}

/** The slug is intentionally immutable so public URLs stay stable after renames. */
export async function updateAdminSpecialty(
  db: Database,
  id: string,
  actorUserId: string,
  input: AdminSpecialtyUpdate,
) {
  return db.transaction(async (tx) => {
    const [existing] = await tx
      .select({ id: specialties.id })
      .from(specialties)
      .where(and(eq(specialties.id, id), isNull(specialties.archivedAt)))
      .limit(1)
      .for("update")
    if (!existing) throw ApiError.notFound(specialtyNotFound)

    const [updated] = await tx
      .update(specialties)
      .set({
        name: input.name,
        iconName: input.iconName,
        description: input.description,
      })
      .where(and(eq(specialties.id, id), isNull(specialties.archivedAt)))
      .returning(specialtyFields)
    if (!updated) throw ApiError.notFound(specialtyNotFound)

    await tx.insert(auditEvents).values({
      actorUserId,
      action: "SPECIALTY_UPDATED",
      entityType: "specialty",
      entityId: id,
    })

    return toSpecialtyItem(updated)
  })
}

export async function getAdminMedicalTest(db: Database, id: string) {
  const [row] = await db
    .select(medicalTestFields)
    .from(medicalTests)
    .where(and(eq(medicalTests.id, id), isNull(medicalTests.archivedAt)))
    .limit(1)
  if (!row) throw ApiError.notFound(testNotFound)
  return toTestItem(row)
}

export async function updateAdminMedicalTest(
  db: Database,
  id: string,
  actor: DirectoryActor,
  input: AdminMedicalTestUpdate,
) {
  return db.transaction(async (tx) => {
    assertAdmin(actor)
    const [existing] = await tx
      .select({ id: medicalTests.id })
      .from(medicalTests)
      .where(and(eq(medicalTests.id, id), isNull(medicalTests.archivedAt)))
      .limit(1)
      .for("update")
    if (!existing) throw ApiError.notFound(testNotFound)

    const [updated] = await tx
      .update(medicalTests)
      .set({
        category: input.category,
        name: input.name,
        shortName: input.shortName,
        keywords: input.keywords,
      })
      .where(and(eq(medicalTests.id, id), isNull(medicalTests.archivedAt)))
      .returning(medicalTestFields)
    if (!updated) throw ApiError.notFound(testNotFound)

    await tx.insert(auditEvents).values({
      actorUserId: actor.id,
      action: "MEDICAL_TEST_UPDATED",
      entityType: "medical_test",
      entityId: id,
    })

    return toTestItem(updated)
  })
}

export function archiveAdminCatalogItem(
  db: Database,
  actor: DirectoryActor,
  kind: "specialty" | "medical_test",
  id: string,
  reason?: string,
) {
  return db.transaction(async (tx) => {
    assertAdmin(actor)
    const table = kind === "specialty" ? specialties : medicalTests
    if (kind === "medical_test") {
      const [test] = await tx
        .select({ id: medicalTests.id })
        .from(medicalTests)
        .where(and(eq(medicalTests.id, id), isNull(medicalTests.archivedAt)))
        .for("update")
      if (!test) throw ApiError.notFound()
      const [price] = await tx
        .select({ id: testPrices.id })
        .from(testPrices)
        .where(and(eq(testPrices.testId, id), isNull(testPrices.archivedAt)))
        .limit(1)
      if (price)
        throw ApiError.conflict("সক্রিয় পরীক্ষার মূল্য রেকর্ড আগে আর্কাইভ করুন।")
    }

    const [updated] = await tx
      .update(table)
      .set({ archivedAt: new Date() })
      .where(and(eq(table.id, id), isNull(table.archivedAt)))
      .returning({ id: table.id })
    if (!updated) throw ApiError.notFound()
    await tx.insert(auditEvents).values({
      actorUserId: actor.id,
      action:
        kind === "specialty" ? "SPECIALTY_ARCHIVED" : "MEDICAL_TEST_ARCHIVED",
      entityType: kind,
      entityId: id,
      ...(reason ? { metadata: { reason } } : {}),
    })
    return { id, archived: true as const }
  })
}
