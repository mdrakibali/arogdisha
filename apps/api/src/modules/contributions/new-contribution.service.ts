import {
  NewContributionPayloadSchemas,
  type ContributionSubmission,
} from "@arogdisha/contracts"
import { eq } from "drizzle-orm"

import type { Database } from "../../db"
import { upazilas } from "../../db/schema"
import { ApiError } from "../../utils/apiError"
import {
  assertActiveSpecialties,
  createAdminDoctor,
} from "../admin/directory/admin-doctors.service"
import { createAdminAmbulance } from "../admin/directory/admin-emergency.service"
import { createAdminFacility } from "../admin/directory/admin-facilities.service"

type NewCategory = ContributionSubmission["category"]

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
  tx: Pick<Database, "transaction">,
  category: NewCategory,
  payload: unknown,
  actorUserId: string,
  sourceId?: string,
) {
  const publicationStatus = "PUBLISHED" as const
  if (category === "doctor") {
    const input = NewContributionPayloadSchemas.doctor.safeParse(payload)
    if (input.success) {
      await createAdminDoctor(tx, actorUserId, {
        ...input.data,
        specialtyIds: input.data.specialtyIds ?? [],
        sourceId,
        publicationStatus,
      })
      return
    }
  } else if (category === "ambulance") {
    const input = NewContributionPayloadSchemas.ambulance.safeParse(payload)
    if (input.success) {
      await createAdminAmbulance(tx, actorUserId, {
        ...input.data,
        publicationStatus,
        sourceId,
      })
      return
    }
  } else if (category !== "correction") {
    const input = NewContributionPayloadSchemas[category].safeParse(payload)
    if (input.success) {
      await createAdminFacility(tx, actorUserId, {
        ...input.data,
        facilityType: category === "clinic" ? "clinic_diagnostic" : category,
        publicationStatus,
        sourceId,
      })
      return
    }
  }
  throw ApiError.conflict("প্রস্তাবিত নতুন রেকর্ডের তথ্য সংশোধন করা প্রয়োজন।")
}
