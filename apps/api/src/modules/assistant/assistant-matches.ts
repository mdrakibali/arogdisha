import type {
  AssistantMatch,
  AssistantTopic,
  AmbulanceListQuery,
  SearchResultItem,
} from "@arogdisha/contracts"

import type { Database } from "../../db"
import { listPublishedAmbulances } from "../ambulances/ambulances.service"
import { listPublishedFacilities } from "../facilities/facilities.service"
import { searchDirectory } from "../search/search.service"

const MAX_MATCHES = 6

type Area = AmbulanceListQuery["upazila"]

type Facility = "hospital" | "clinic_diagnostic" | "blood_bank" | "pharmacy"

/** Words that say nothing about which test or place is meant. */
const COMMON =
  /^(টেস্ট\S*|পরীক্ষা\S*|দাম|খরচ|কত|টাকা|লাগে|লাগবে|করাব|করাতে|কোথায়|কোথায়|হাসপাতাল\S*|ক্লিনিক\S*|ডায়াগনস্টিক|সেন্টার|নম্বর|ঠিকানা|আছে|রক্তের|test|tests|price|clinic|hospital|kothay|kothai|kon|koto|khoroch|dam|taka|lagbe|korbo|korabo|ache|ase|amar|kivabe|number|porikkha)$/i

/** "সেন্টারের" and "সেন্টার" are the same word. */
const bare = (word: string) => word.replace(/(?<=.{3})(ের|টি|টা|টার)$/u, "")

/** What people call the district hospital, which is listed by its full name. */
const DISTRICT_HOSPITAL =
  /(সদর|সরকারি|জেলা)\s*হাসপাতাল|(২৫০|250)\s*(শয্যা|bed)|(sadar|sodor|govt|government)\s*hosp/iu

/** Each one is a search of its own, so only the best few are tried. */
const MAX_TERMS = 4

/**
 * The names as the model read them, then the single words of what was typed,
 * because people write "সিবিসি টেস্টের দাম কত".
 */

export function searchTerms(names: readonly string[], text: string) {
  const words = text
    .split(/[\s,।?()]+/)
    .filter((word) => word.length > 2 && !COMMON.test(word))
    .map(bare)
  const usual = DISTRICT_HOSPITAL.test(text) ? ["২৫০ শয্যা"] : []
  return [...new Set([...usual, ...names.slice(0, MAX_TERMS), ...words])]
    .filter((term) => term.length > 1 && term.length <= 100)
    .slice(0, MAX_TERMS)
}

async function facilities(
  db: Database,
  types: readonly Facility[],
  query: { q?: string; upazilaSlug?: string },
): Promise<AssistantMatch[]> {
  const lists = await Promise.all(
    types.map(async (facilityType) =>
      (
        await listPublishedFacilities(db, {
          ...query,
          facilityType,
          limit: MAX_MATCHES,
        })
      ).items.map((item) => ({
        id: item.id,
        entityType: facilityType satisfies SearchResultItem["entityType"],
        title: item.name,
        subtitle: item.address ?? item.upazilaName,
        slug: item.slug,
        upazila: item.upazilaName,
        phone: item.phonePrimary,
      })),
    ),
  )
  return lists.flat().slice(0, MAX_MATCHES)
}

/** What our directory holds for a need, the named one first. */
export async function findMatches(
  db: Database,
  topic: AssistantTopic,
  terms: readonly string[],
  upazilaSlug: Area,
): Promise<AssistantMatch[]> {
  if (topic === "test") {
    for (const q of terms) {
      const found = await searchDirectory(db, {
        q,
        type: "test",
        limit: MAX_MATCHES,
      })
      if (found.length) return found.map((item) => ({ ...item, phone: null }))
    }
    return []
  }
  if (topic === "ambulance") {
    const read = async (upazila?: Area) =>
      (
        await listPublishedAmbulances(db, {
          page: 1,
          limit: MAX_MATCHES,
          upazila,
        })
      ).items
    const local = upazilaSlug ? await read(upazilaSlug) : []
    return (local.length ? local : await read()).map((item) => ({
      id: item.id,
      entityType: "ambulance" as const,
      title: item.name,
      subtitle: item.coverageArea ?? item.upazilaName,
      slug: item.slug,
      upazila: item.upazilaName,
      phone: item.phonePrimary,
    }))
  }
  if (topic === "place") {
    const types = ["hospital", "clinic_diagnostic"] as const
    for (const q of terms) {
      const found = await facilities(db, types, { q })
      if (found.length) return found
    }
    return facilities(db, ["clinic_diagnostic"], { upazilaSlug })
  }
  if (topic === "pharmacy" || topic === "blood") {
    const type = topic === "blood" ? "blood_bank" : "pharmacy"
    const local = upazilaSlug
      ? await facilities(db, [type], { upazilaSlug })
      : []
    return local.length ? local : facilities(db, [type], {})
  }
  return []
}
