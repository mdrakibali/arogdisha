import type { SearchResultItem } from "@arogdisha/contracts"

import type { Database } from "../../db/client"
import { escapeLikePattern } from "../../utils/like"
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

/** Every kind gets its turn, so many clinics do not push out the doctors. */
export function shareResults<T>(groups: readonly T[][], limit: number): T[] {
  const taken = groups.map(() => 0)
  let left = limit
  for (
    let turn = 0;
    left > 0 && groups.some((group) => group.length > turn);
    turn += 1
  )
    groups.forEach((group, index) => {
      if (group.length <= turn || left === 0) return
      taken[index] = turn + 1
      left -= 1
    })
  return groups.flatMap((group, index) => group.slice(0, taken[index]))
}

export async function searchDirectory(
  db: Database,
  query: SearchQuery,
): Promise<SearchResultItem[]> {
  const normalized = normalizeSearchQuery(query.q)
  if (!normalized) return []

  const pattern = `%${escapeLikePattern(normalized)}%`
  const perGroupLimit = query.type ? query.limit : Math.min(query.limit, 10)
  const groups: SearchResultItem[][] = []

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
    groups.push(
      await queryFacilitySearch(db, {
        facilityTypes,
        pattern,
        text: normalized,
        upazila: query.upazila,
        limit: perGroupLimit,
      }),
    )
  }

  if (!query.type || query.type === "doctor") {
    groups.push(
      await queryDoctorSearch(db, {
        pattern,
        text: normalized,
        upazila: query.upazila,
        limit: perGroupLimit,
      }),
    )
  }

  if (!query.type || query.type === "test") {
    groups.push(
      await queryTestSearch(db, {
        pattern: `%${escapeLikePattern(listedTestName(normalized))}%`,
        text: normalized,
        upazila: query.upazila,
        limit: perGroupLimit,
      }),
    )
  }

  if (!query.type || query.type === "ambulance") {
    groups.push(
      await queryAmbulanceSearch(db, {
        pattern,
        text: normalized,
        upazila: query.upazila,
        limit: perGroupLimit,
      }),
    )
  }

  if (!query.type || query.type === "emergency") {
    groups.push(
      await queryEmergencySearch(db, {
        pattern,
        text: normalized,
        upazila: query.upazila,
        limit: perGroupLimit,
      }),
    )
  }

  return shareResults(groups, query.limit)
}
