import {
  NewContributionPayloadSchemas,
  ThakurgaonUpazilaSlugSchema,
  type AdminVerificationInput,
  type ContributionSubmission,
} from "@arogdisha/contracts"
import { and, eq, inArray, isNull } from "drizzle-orm"

import type { Database } from "../../db"
import {
  auditEvents,
  bloodBankServices,
  facilityServices,
  healthcareFacilities,
  medicalTests,
  testPrices,
  upazilas,
} from "../../db/schema"
import { ApiError } from "../../utils/apiError"
import {
  assertActiveSpecialties,
  createAdminDoctor,
} from "../admin/directory/admin-doctors.service"
import { createAdminChamber } from "../admin/directory/admin-chambers.service"
import { createAdminAmbulance } from "../admin/directory/admin-emergency.service"
import { createAdminFacility } from "../admin/directory/admin-facilities.service"

type NewCategory = ContributionSubmission["category"]

/** A live record that an approval created or changed. */
export type AppliedRecord = Pick<
  AdminVerificationInput,
  "entityType" | "entityId"
>

async function publishedChamberFacilities(
  db: Pick<Database, "select">,
  ids: string[],
) {
  const distinctIds = [...new Set(ids)]
  if (!distinctIds.length) return []
  const rows = await db
    .select({
      id: healthcareFacilities.id,
      name: healthcareFacilities.name,
      upazilaSlug: upazilas.slug,
    })
    .from(healthcareFacilities)
    .innerJoin(upazilas, eq(healthcareFacilities.upazilaId, upazilas.id))
    .where(
      and(
        inArray(healthcareFacilities.id, distinctIds),
        eq(healthcareFacilities.publicationStatus, "PUBLISHED"),
        inArray(healthcareFacilities.facilityType, [
          "hospital",
          "clinic_diagnostic",
        ]),
        isNull(healthcareFacilities.deletedAt),
      ),
    )
    .for("share", { of: healthcareFacilities })
  if (rows.length !== distinctIds.length)
    throw ApiError.badRequest("প্রকাশিত চেম্বার প্রতিষ্ঠান নির্বাচন করুন।")
  return rows
}

async function activeCatalogTests(db: Pick<Database, "select">, ids: string[]) {
  if (!ids.length) return
  const rows = await db
    .select({ id: medicalTests.id })
    .from(medicalTests)
    .where(and(inArray(medicalTests.id, ids), isNull(medicalTests.archivedAt)))
    .for("share")
  if (rows.length !== ids.length)
    throw ApiError.badRequest("সক্রিয় তালিকা থেকে পরীক্ষা নির্বাচন করুন।")
}

export async function validateNewContribution(
  db: Pick<Database, "select">,
  category: NewCategory,
  payload: unknown,
) {
  const parsed =
    category === "correction"
      ? undefined
      : NewContributionPayloadSchemas[category].safeParse(payload)
  if (!parsed?.success)
    throw ApiError.badRequest("প্রস্তাবিত নতুন রেকর্ডের তথ্য সঠিক নয়।")

  if ("specialtyIds" in parsed.data && parsed.data.specialtyIds) {
    await assertActiveSpecialties(db, parsed.data.specialtyIds)
  }
  if ("chambers" in parsed.data && parsed.data.chambers) {
    await publishedChamberFacilities(
      db,
      parsed.data.chambers.map((row) => row.facilityId),
    )
  }
  if (category === "clinic") {
    const clinic = NewContributionPayloadSchemas.clinic.parse(payload)
    await activeCatalogTests(
      db,
      clinic.services?.flatMap((row) => (row.testId ? [row.testId] : [])) ?? [],
    )
  }
  if ("upazilaSlug" in parsed.data) {
    const [upazila] = await db
      .select({ id: upazilas.id })
      .from(upazilas)
      .where(eq(upazilas.slug, parsed.data.upazilaSlug))
      .limit(1)
    if (!upazila) throw ApiError.badRequest("অবৈধ উপজেলা।")
  }
}

export async function publishNewContribution(
  tx: Pick<Database, "transaction" | "select" | "insert">,
  category: NewCategory,
  payload: unknown,
  actorUserId: string,
  sourceId?: string,
): Promise<AppliedRecord[]> {
  const publicationStatus = "PUBLISHED" as const
  if (category === "doctor") {
    const input = NewContributionPayloadSchemas.doctor.safeParse(payload)
    if (input.success) {
      const { chambers = [], specialtyIds = [], ...profile } = input.data
      const facilities = await publishedChamberFacilities(
        tx,
        chambers.map((row) => row.facilityId),
      )
      const doctor = await createAdminDoctor(tx, actorUserId, {
        ...profile,
        specialtyIds,
        sourceId,
        publicationStatus,
      })
      const applied: AppliedRecord[] = [
        { entityType: "doctor", entityId: doctor.id },
      ]
      for (const [index, chamber] of chambers.entries()) {
        const facility = facilities.find((row) => row.id === chamber.facilityId)
        if (!facility) throw ApiError.badRequest("চেম্বার প্রতিষ্ঠান পাওয়া যায়নি।")
        const created = await createAdminChamber(tx, actorUserId, {
          doctorId: doctor.id,
          facilityId: facility.id,
          chamberName: facility.name,
          upazilaSlug: ThakurgaonUpazilaSlugSchema.parse(facility.upazilaSlug),
          serialPhone: chamber.serialPhone,
          visitFeeBdt: chamber.visitFeeBdt,
          slots: chamber.slots,
          sourceId,
          isActive: true,
          isPrimary: index === 0,
        })
        applied.push({ entityType: "doctor_chamber", entityId: created.id })
      }
      return applied
    }
  } else if (category === "ambulance") {
    const input = NewContributionPayloadSchemas.ambulance.safeParse(payload)
    if (input.success) {
      const ambulance = await createAdminAmbulance(tx, actorUserId, {
        ...input.data,
        publicationStatus,
        sourceId,
      })
      return [{ entityType: "ambulance", entityId: ambulance.id }]
    }
  } else if (category !== "correction") {
    const input = NewContributionPayloadSchemas[category].safeParse(payload)
    if (input.success) {
      const { services: submitted, ...facilityFields } = {
        services: undefined,
        ...input.data,
      }
      const services: Array<{
        serviceName: string
        serviceFeeBdt: string | null
      }> = submitted ?? []
      const facility = await createAdminFacility(tx, actorUserId, {
        ...facilityFields,
        facilityType: category === "clinic" ? "clinic_diagnostic" : category,
        publicationStatus,
        sourceId,
      })
      const applied: AppliedRecord[] = [
        { entityType: "facility", entityId: facility.id },
      ]
      if (category === "clinic") {
        const rows =
          NewContributionPayloadSchemas.clinic.parse(payload).services ?? []
        const prices = rows.flatMap((row) =>
          row.testId
            ? [
                {
                  facilityId: facility.id,
                  facilityType: "clinic_diagnostic" as const,
                  testId: row.testId,
                  priceBdt: row.serviceFeeBdt,
                  unit: row.unit,
                  sourceId,
                },
              ]
            : [],
        )
        await activeCatalogTests(
          tx,
          prices.map((row) => row.testId),
        )
        if (rows.length)
          await tx.insert(facilityServices).values(
            rows.map((row, index) => ({
              facilityId: facility.id,
              serviceKey: `service-${index + 1}`,
              label: row.serviceName,
            })),
          )
        if (prices.length) {
          const created = await tx
            .insert(testPrices)
            .values(prices)
            .returning({ id: testPrices.id })
          applied.push(
            ...created.map(({ id }) => ({
              entityType: "test_price" as const,
              entityId: id,
            })),
          )
        }
      }
      if (category === "blood_bank" && services.length) {
        const created = await tx
          .insert(bloodBankServices)
          .values(
            services.map((row) => ({
              facilityId: facility.id,
              serviceName: row.serviceName,
              serviceFeeBdt: row.serviceFeeBdt,
              sourceId,
            })),
          )
          .returning({ id: bloodBankServices.id })
        applied.push(
          ...created.map(({ id }) => ({
            entityType: "blood_bank_service" as const,
            entityId: id,
          })),
        )
      }
      if (services.length)
        await tx.insert(auditEvents).values({
          actorUserId,
          action: "CONTRIBUTION_SERVICES_CREATED",
          entityType: "healthcare_facility",
          entityId: facility.id,
        })
      return applied
    }
  }
  throw ApiError.conflict("প্রস্তাবিত নতুন রেকর্ডের তথ্য সংশোধন করা প্রয়োজন।")
}
