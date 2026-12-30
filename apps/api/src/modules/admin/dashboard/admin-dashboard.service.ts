import type { AdminDashboardSummary } from "@arogdisha/contracts"
import { and, desc, eq, isNull, ne, sql } from "drizzle-orm"

import type { Database } from "../../../db"
import {
  ambulanceServices,
  auditEvents,
  contributions,
  doctors,
  healthcareFacilities,
  medicalTests,
  reviews,
  roleDelegations,
} from "../../../db/schema"
import {
  activeDelegationFor,
  hasPermission,
} from "../../../middleware/authorization"

import type { AuthUser } from "../../../types/env"
import { ApiError } from "../../../utils/apiError"
import {
  assertModerator,
  contributionScope,
  reviewScope,
} from "../moderation/moderation-scope"
import { countHeldCommunity } from "../community/admin-community.service"
import { listVerificationQueue } from "../verification/verification-queue.service"

const unavailableCounts = {
  doctors: 0,
  publishedDoctors: 0,
  facilities: 0,
  publishedClinics: 0,
  bloodBanks: 0,
  pharmacies: 0,
  ambulances: 0,
  medicalTests: 0,
  pendingReviews: 0,
  pendingContributions: 0,
  pendingCommunity: 0,
  verifiedFacilities: 0,
  unverifiedFacilities: 0,
}

async function getScopedDashboard(
  db: Database,
  actor: AuthUser,
): Promise<AdminDashboardSummary> {
  if (actor.role === "VERIFIER") {
    const [grant] = await db
      .select({ id: roleDelegations.id })
      .from(roleDelegations)
      .where(activeDelegationFor(actor.id, "VERIFIER"))
      .limit(1)
    if (!grant) throw ApiError.forbidden()
    const { meta } = await listVerificationQueue(db, actor, {
      page: 1,
      limit: 1,
    })
    return {
      scope: "VERIFICATION",
      pendingVerification: meta.total,
      counts: unavailableCounts,
      recentAuditEvents: [],
    }
  }

  await assertModerator(db, actor)
  const pendingReviews = await countWhere(
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(reviews)
      .where(
        and(
          eq(reviews.status, "PENDING"),
          isNull(reviews.deletedAt),
          reviewScope(db, actor),
        ),
      ),
  )
  const pendingContributions = await countWhere(
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(contributions)
      .where(
        and(eq(contributions.status, "PENDING"), contributionScope(db, actor)),
      ),
  )
  return {
    scope: "MODERATION",
    counts: {
      ...unavailableCounts,
      pendingReviews,
      pendingContributions,
      pendingCommunity: await countHeldCommunity(db),
    },
    recentAuditEvents: [],
  }
}

async function countWhere(
  query: Promise<Array<{ count: number }>>,
): Promise<number> {
  const rows = await query
  return rows[0]?.count ?? 0
}

export async function getAdminDashboardSummary(
  db: Database,
  actor: AuthUser,
): Promise<AdminDashboardSummary> {
  if (actor.role !== "ADMIN" && actor.role !== "MODERATOR")
    return getScopedDashboard(db, actor)
  const canReadAudit = hasPermission(actor.role, "audit:read")

  const [
    doctorsCount,
    publishedDoctorsCount,
    facilitiesCount,
    publishedClinicsCount,
    bloodBanksCount,
    pharmaciesCount,
    ambulancesCount,
    medicalTestsCount,
    pendingReviewsCount,
    pendingContributionsCount,
    pendingCommunity,
    verifiedFacilitiesCount,
    unverifiedFacilitiesCount,
    recentEvents,
  ] = await Promise.all([
    countWhere(
      db
        .select({ count: sql<number>`cast(count(*) as int)` })
        .from(doctors)
        .where(isNull(doctors.deletedAt)),
    ),
    countWhere(
      db
        .select({ count: sql<number>`cast(count(*) as int)` })
        .from(doctors)
        .where(
          and(
            eq(doctors.publicationStatus, "PUBLISHED"),
            isNull(doctors.deletedAt),
          ),
        ),
    ),
    countWhere(
      db
        .select({ count: sql<number>`cast(count(*) as int)` })
        .from(healthcareFacilities)
        .where(isNull(healthcareFacilities.deletedAt)),
    ),
    countWhere(
      db
        .select({ count: sql<number>`cast(count(*) as int)` })
        .from(healthcareFacilities)
        .where(
          and(
            eq(healthcareFacilities.facilityType, "clinic_diagnostic"),
            eq(healthcareFacilities.publicationStatus, "PUBLISHED"),
            isNull(healthcareFacilities.deletedAt),
          ),
        ),
    ),
    countWhere(
      db
        .select({ count: sql<number>`cast(count(*) as int)` })
        .from(healthcareFacilities)
        .where(
          and(
            eq(healthcareFacilities.facilityType, "blood_bank"),
            isNull(healthcareFacilities.deletedAt),
          ),
        ),
    ),
    countWhere(
      db
        .select({ count: sql<number>`cast(count(*) as int)` })
        .from(healthcareFacilities)
        .where(
          and(
            eq(healthcareFacilities.facilityType, "pharmacy"),
            isNull(healthcareFacilities.deletedAt),
          ),
        ),
    ),
    countWhere(
      db
        .select({ count: sql<number>`cast(count(*) as int)` })
        .from(ambulanceServices)
        .where(isNull(ambulanceServices.deletedAt)),
    ),
    countWhere(
      db
        .select({ count: sql<number>`cast(count(*) as int)` })
        .from(medicalTests),
    ),
    countWhere(
      db
        .select({ count: sql<number>`cast(count(*) as int)` })
        .from(reviews)
        .where(and(eq(reviews.status, "PENDING"), isNull(reviews.deletedAt))),
    ),
    countWhere(
      db
        .select({ count: sql<number>`cast(count(*) as int)` })
        .from(contributions)
        .where(eq(contributions.status, "PENDING")),
    ),
    countHeldCommunity(db),
    countWhere(
      db
        .select({ count: sql<number>`cast(count(*) as int)` })
        .from(healthcareFacilities)
        .where(
          and(
            eq(healthcareFacilities.verificationStatus, "VERIFIED"),
            isNull(healthcareFacilities.deletedAt),
          ),
        ),
    ),
    countWhere(
      db
        .select({ count: sql<number>`cast(count(*) as int)` })
        .from(healthcareFacilities)
        .where(
          and(
            ne(healthcareFacilities.verificationStatus, "VERIFIED"),
            isNull(healthcareFacilities.deletedAt),
          ),
        ),
    ),
    canReadAudit
      ? db
          .select()
          .from(auditEvents)
          .orderBy(desc(auditEvents.createdAt), desc(auditEvents.id))
          .limit(10)
      : Promise.resolve([]),
  ])

  return {
    scope: "GLOBAL",
    counts: {
      doctors: doctorsCount,
      publishedDoctors: publishedDoctorsCount,
      facilities: facilitiesCount,
      publishedClinics: publishedClinicsCount,
      bloodBanks: bloodBanksCount,
      pharmacies: pharmaciesCount,
      ambulances: ambulancesCount,
      medicalTests: medicalTestsCount,
      pendingReviews: pendingReviewsCount,
      pendingContributions: pendingContributionsCount,
      pendingCommunity,
      verifiedFacilities: verifiedFacilitiesCount,
      unverifiedFacilities: unverifiedFacilitiesCount,
    },
    recentAuditEvents: recentEvents.map((ev) => ({
      id: ev.id,
      actorUserId: ev.actorUserId ?? null,
      action: ev.action,
      entityType: ev.entityType,
      entityId: ev.entityId ?? null,
      createdAt: ev.createdAt.toISOString(),
    })),
  }
}
