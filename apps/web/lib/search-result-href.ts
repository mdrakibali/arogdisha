import type { SearchResultItem } from "@arogdisha/contracts"

const routes = {
  hospital: "/hospitals",
  clinic_diagnostic: "/clinics",
  doctor: "/doctors",
  test: "/test-prices",
  blood_bank: "/blood-banks",
  pharmacy: "/pharmacies",
  ambulance: "/ambulances",
  emergency: "/emergency",
} satisfies Record<SearchResultItem["entityType"], string>

export function searchResultHref({ entityType, slug }: SearchResultItem) {
  const root = routes[entityType]
  return entityType === "hospital" || entityType === "emergency"
    ? root
    : `${root}/${encodeURIComponent(slug)}`
}
