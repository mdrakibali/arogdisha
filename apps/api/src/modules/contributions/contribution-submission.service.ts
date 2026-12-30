import {
  ContributionSubmissionSchema,
  type ContributionDetail,
  type ContributionSubmission,
} from "@arogdisha/contracts"

import type { Database } from "../../db"
import { contributions, stagedRevisions } from "../../db/schema"
import { ApiError } from "../../utils/apiError"
import { notifyStaff } from "../notifications/notifications.service"
import { getPublishedTargetVersion } from "./contribution-target.service"
import { toContributionDetail } from "./contributions.dto"
import { validateNewContribution } from "./new-contribution.service"

export async function createContribution(
  db: Database,
  actorUserId: string,
  input: ContributionSubmission,
): Promise<ContributionDetail> {
  if (!ContributionSubmissionSchema.safeParse(input).success)
    throw ApiError.badRequest("প্রস্তাবিত তথ্য সঠিক নয়।")

  return db.transaction(async (tx) => {
    const { targetEntityId, targetEntityType } = input
    let baseVersion = 1
    if (targetEntityId && targetEntityType) {
      const expectedCategory =
        targetEntityType === "clinic_diagnostic" ? "clinic" : targetEntityType
      if (
        input.category !== "correction" &&
        input.category !== expectedCategory
      ) {
        throw ApiError.badRequest(
          "প্রস্তাবের বিভাগ ও সংশ্লিষ্ট রেকর্ডের ধরন মেলেনি।",
        )
      }
      const version = await getPublishedTargetVersion(
        tx,
        targetEntityType,
        targetEntityId,
      )
      if (version === undefined)
        throw ApiError.notFound("সংশ্লিষ্ট প্রকাশিত রেকর্ড খুঁজে পাওয়া যায়নি।")
      if (input.baseVersion !== undefined && input.baseVersion !== version) {
        throw ApiError.conflict("সংশ্লিষ্ট রেকর্ড ইতিমধ্যে পরিবর্তিত হয়েছে।")
      }
      baseVersion = version
    } else {
      await validateNewContribution(tx, input.category, input.proposedPayload)
    }
    const [created] = await tx
      .insert(contributions)
      .values({
        submittedByUserId: actorUserId,
        category: input.category,
        targetEntityType: input.targetEntityType ?? null,
        targetEntityId: input.targetEntityId ?? null,
        status: "PENDING",
        sourceNote: input.sourceNote ?? null,
        version: 1,
      })
      .returning()

    if (!created) throw ApiError.internal("জমা দেওয়া তথ্য সেভ করা যায়নি।")

    const [revision] = await tx
      .insert(stagedRevisions)
      .values({
        contributionId: created.id,
        baseVersion,
        proposedPayload: input.proposedPayload,
        diffSummary: { changedFields: Object.keys(input.proposedPayload) },
      })
      .returning()

    if (!revision) throw ApiError.internal("প্রস্তাবিত সংশোধন সেভ করা যায়নি।")
    await notifyStaff(tx, "submissions", actorUserId)
    return toContributionDetail(
      created,
      revision,
      targetEntityId ? baseVersion : null,
    )
  })
}
