import type { AdminDashboardSummary } from "@arogdisha/contracts"
import { and, desc, eq, isNull, ne, sql } from "drizzle-orm"

import type { Database } from "../../../db"
import { assertAdmin } from "../../../middleware/authorization"
import {
  ambulanceServices,
  auditEvents,
  contributions,
  doctors,
  healthcareFacilities,
  medicalTests,
  reviews,
} from "../../../db/schema"

import type { AuthUser } from "../../../types/env"
import { countHeldCommunity } from "../community/admin-community.service"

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
  assertAdmin(actor)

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
    db
      .select()
      .from(auditEvents)
      .orderBy(desc(auditEvents.createdAt), desc(auditEvents.id))
      .limit(10),
  ])

  return {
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
