import type {
  ContributionDetail,
  ContributionSummary,
} from "@arogdisha/contracts"
import { z } from "zod"

import type { contributions, stagedRevisions } from "../../db/schema"

export function toContributionSummary(
  row: typeof contributions.$inferSelect,
): ContributionSummary {
  return {
    id: row.id,
    category: row.category,
    targetEntityType: row.targetEntityType ?? null,
    targetEntityId: row.targetEntityId ?? null,
    status: row.status,
    sourceNote: row.sourceNote ?? null,
    version: row.version,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

const recordSchema = z.record(z.string(), z.unknown())

export function toContributionDetail(
  row: typeof contributions.$inferSelect,
  revision: typeof stagedRevisions.$inferSelect | null,
  currentTargetVersion: number | null,
  moderationHistory: ContributionDetail["moderationHistory"] = [],
): ContributionDetail {
  return {
    ...toContributionSummary(row),
    baseVersion: revision?.baseVersion ?? 1,
    proposedPayload:
      recordSchema.safeParse(revision?.proposedPayload).data ?? {},
    diffSummary: recordSchema.safeParse(revision?.diffSummary).data ?? null,
    appliedAt: revision?.appliedAt?.toISOString() ?? null,
    conflict: Boolean(
      row.targetEntityId &&
      revision &&
      !["APPROVED", "REJECTED", "WITHDRAWN"].includes(row.status) &&
      revision.baseVersion !== currentTargetVersion,
    ),
    currentTargetVersion,
    moderationHistory,
  }
}
