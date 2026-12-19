import {
  AdminBloodBankServicesSchema,
  type AdminBloodBankServicesUpdateSchema,
} from "@arogdisha/contracts"
import { and, asc, eq, inArray, isNull, sql } from "drizzle-orm"
import type { z } from "zod"

import type { Database } from "../../../db"
import {
  auditEvents,
  bloodBankServices,
  healthcareFacilities,
  informationSources,
} from "../../../db/schema"
import { ApiError } from "../../../utils/apiError"

const activeBloodBank = (id: string) =>
  and(
    eq(healthcareFacilities.id, id),
    eq(healthcareFacilities.facilityType, "blood_bank"),
    isNull(healthcareFacilities.deletedAt),
  )

async function readServices(
  db: Pick<Database, "select">,
  facilityId: string,
  version: number,
) {
  const rows = await db
    .select()
    .from(bloodBankServices)
    .where(eq(bloodBankServices.facilityId, facilityId))
    .orderBy(asc(bloodBankServices.serviceName), asc(bloodBankServices.id))
  return AdminBloodBankServicesSchema.parse({
    facilityId,
    version,
    services: rows.map(
      ({
        id,
        serviceName,
        serviceFeeBdt,
        sourceId,
        lastVerifiedAt,
        version: recordVersion,
        verificationStatus,
      }) => ({
        id,
        serviceName,
        serviceFeeBdt,
        sourceId,
        lastVerifiedAt: lastVerifiedAt?.toISOString() ?? null,
        version: recordVersion,
        verificationStatus,
      }),
    ),
  })
}

export function listBloodBankServices(db: Database, facilityId: string) {
  return db.transaction(
    async (tx) => {
      const [bank] = await tx
        .select({ version: healthcareFacilities.version })
        .from(healthcareFacilities)
        .where(activeBloodBank(facilityId))
      if (!bank) throw ApiError.notFound()
      return readServices(tx, facilityId, bank.version)
    },
    { isolationLevel: "repeatable read", accessMode: "read only" },
  )
}

export function saveBloodBankServices(
  db: Database,
  facilityId: string,
  actorUserId: string,
  input: z.output<typeof AdminBloodBankServicesUpdateSchema>,
) {
  return db.transaction(async (tx) => {
    const [bank] = await tx
      .select({ version: healthcareFacilities.version })
      .from(healthcareFacilities)
      .where(activeBloodBank(facilityId))
      .for("update")
    if (!bank) throw ApiError.notFound()
    if (bank.version !== input.expectedVersion)
      throw ApiError.conflict("প্রতিষ্ঠানের তথ্য ইতিমধ্যে পরিবর্তিত হয়েছে।")

    const sourceIds = [
      ...new Set(
        input.services.flatMap(({ sourceId }) => (sourceId ? [sourceId] : [])),
      ),
    ]
    if (sourceIds.length) {
      const found = await tx
        .select({ id: informationSources.id })
        .from(informationSources)
        .where(inArray(informationSources.id, sourceIds))
      if (found.length !== sourceIds.length)
        throw ApiError.badRequest("অবৈধ তথ্যসূত্র।")
    }
    await tx
      .delete(bloodBankServices)
      .where(eq(bloodBankServices.facilityId, facilityId))
    if (input.services.length)
      await tx
        .insert(bloodBankServices)
        .values(input.services.map((service) => ({ ...service, facilityId })))

    await tx
      .update(healthcareFacilities)
      .set({
        version: sql`${healthcareFacilities.version} + 1`,
        updatedAt: new Date(),
      })
      .where(activeBloodBank(facilityId))
    await tx.insert(auditEvents).values({
      actorUserId,
      entityId: facilityId,
      entityType: "healthcare_facility",
      action: "BLOOD_BANK_SERVICES_UPDATED",
    })
    return readServices(tx, facilityId, bank.version + 1)
  })
}
