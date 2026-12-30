import type { SearchResultItem } from "@arogdisha/contracts"

import type { Database } from "../../db/client"
import { normalizeSearchQuery } from "../../utils/query"
import {
  queryAmbulanceSearch,
  queryDoctorSearch,
  queryEmergencySearch,
  queryFacilitySearch,
  queryTestSearch,
} from "./search.repository"
import type { SearchQuery } from "./search.validation"
import { listedTestName } from "./test-spelling"

function escapeLike(term: string): string {
  return term
    .replaceAll("\\", "\\\\")
    .replaceAll("%", "\\%")
    .replaceAll("_", "\\_")
}

export async function searchDirectory(
  db: Database,
  query: SearchQuery,
): Promise<SearchResultItem[]> {
  const normalized = normalizeSearchQuery(query.q)
  if (!normalized) return []

  const pattern = `%${escapeLike(normalized)}%`
  const perGroupLimit = query.type ? query.limit : Math.min(query.limit, 10)
  const results: SearchResultItem[] = []

  const facilityTypes: (
    "hospital" | "clinic_diagnostic" | "blood_bank" | "pharmacy"
  )[] = []
  if (!query.type || query.type === "hospital") facilityTypes.push("hospital")
  if (!query.type || query.type === "clinic_diagnostic")
    facilityTypes.push("clinic_diagnostic")
  if (!query.type || query.type === "blood_bank")
    facilityTypes.push("blood_bank")
  if (!query.type || query.type === "pharmacy") facilityTypes.push("pharmacy")

  if (facilityTypes.length > 0) {
    results.push(
      ...(await queryFacilitySearch(db, {
        facilityTypes,
        pattern,
        text: normalized,
        upazila: query.upazila,
        limit: perGroupLimit,
      })),
    )
  }

  if (!query.type || query.type === "doctor") {
    results.push(
      ...(await queryDoctorSearch(db, {
        pattern,
        text: normalized,
        upazila: query.upazila,
        limit: perGroupLimit,
      })),
    )
  }

  if (!query.type || query.type === "test") {
    results.push(
      ...(await queryTestSearch(db, {
        pattern: `%${escapeLike(listedTestName(normalized))}%`,
        text: normalized,
        upazila: query.upazila,
        limit: perGroupLimit,
      })),
    )
  }

  if (!query.type || query.type === "ambulance") {
    results.push(
      ...(await queryAmbulanceSearch(db, {
        pattern,
        text: normalized,
        upazila: query.upazila,
        limit: perGroupLimit,
      })),
    )
  }

  if (!query.type || query.type === "emergency") {
    results.push(
      ...(await queryEmergencySearch(db, {
        pattern,
        text: normalized,
        upazila: query.upazila,
        limit: perGroupLimit,
      })),
    )
  }

  return results.slice(0, query.limit)
}
