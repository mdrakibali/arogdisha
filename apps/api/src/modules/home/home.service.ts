import type { HomeSummary } from "@arogdisha/contracts"
import { and, eq, isNull, sql, not } from "drizzle-orm"

import type { Database } from "../../db"
import {
  ambulanceServices,
  doctors,
  emergencyContacts,
  healthcareFacilities,
  medicalTests,
} from "../../db/schema"
import { listEmergencyContacts } from "../emergency/emergency.service"
import { listThakurgaonUpazilas } from "../geography/geography.service"

async function countPublishedFacility(
  db: Database,
  facilityType: "hospital" | "clinic_diagnostic" | "blood_bank" | "pharmacy",
): Promise<number> {
  const [row] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(healthcareFacilities)
    .where(
      and(
        eq(healthcareFacilities.facilityType, facilityType),
        eq(healthcareFacilities.publicationStatus, "PUBLISHED"),
        not(healthcareFacilities.isSample),
        isNull(healthcareFacilities.deletedAt),
      ),
    )
  return row?.count ?? 0
}

export async function getHomeSummary(db: Database): Promise<HomeSummary> {
  const [
    hospitals,
    clinics,
    bloodBanks,
    pharmacies,
    doctorRow,
    ambulanceRow,
    testRow,
    emergencyRow,
    upazilaItems,
    featuredContacts,
  ] = await Promise.all([
    countPublishedFacility(db, "hospital"),
    countPublishedFacility(db, "clinic_diagnostic"),
    countPublishedFacility(db, "blood_bank"),
    countPublishedFacility(db, "pharmacy"),
    db
      .select({ count: sql<number>`cast(count(*) as int)` })
      .from(doctors)
      .where(
        and(
          eq(doctors.publicationStatus, "PUBLISHED"),
          not(doctors.isSample),
          isNull(doctors.deletedAt),
        ),
      )
      .then((rows) => rows[0]?.count ?? 0),
    db
      .select({ count: sql<number>`cast(count(*) as int)` })
      .from(ambulanceServices)
      .where(
        and(
          eq(ambulanceServices.publicationStatus, "PUBLISHED"),
          not(ambulanceServices.isSample),
          isNull(ambulanceServices.deletedAt),
        ),
      )
      .then((rows) => rows[0]?.count ?? 0),
    db
      .select({ count: sql<number>`cast(count(*) as int)` })
      .from(medicalTests)
      .where(isNull(medicalTests.archivedAt))
      .then((rows) => rows[0]?.count ?? 0),
    db
      .select({ count: sql<number>`cast(count(*) as int)` })
      .from(emergencyContacts)
      .where(
        and(
          isNull(emergencyContacts.deletedAt),
          not(emergencyContacts.isSample),
        ),
      )
      .then((rows) => rows[0]?.count ?? 0),
    listThakurgaonUpazilas(db),
    listEmergencyContacts(db, { limit: 6 }),
  ])

  return {
    counts: {
      hospitals,
      clinics,
      doctors: doctorRow,
      bloodBanks,
      pharmacies,
      ambulances: ambulanceRow,
      tests: testRow,
      emergencyContacts: emergencyRow,
    },
    upazilas: upazilaItems,
    featuredEmergencyContacts: featuredContacts,
  }
}
