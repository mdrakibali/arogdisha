import type { AdminDashboardSummary, UserRole } from "@arogdisha/contracts"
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
} from "../../../db/schema"
import { hasPermission } from "../../../middleware/authorization"

async function countWhere(
  query: Promise<Array<{ count: number }>>,
): Promise<number> {
  const rows = await query
  return rows[0]?.count ?? 0
}

export async function getAdminDashboardSummary(
  db: Database,
  actorRole: UserRole,
): Promise<AdminDashboardSummary> {
  const canReadAudit = hasPermission(actorRole, "audit:read")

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
