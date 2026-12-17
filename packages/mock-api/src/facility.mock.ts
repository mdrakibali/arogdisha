import { FacilityDirectoryResponseSchema } from "@arogdisha/contracts"

export function getFacilityDirectory() {
  return FacilityDirectoryResponseSchema.parse({
    items: [],
    page: 1,
    limit: 20,
    total: 0,
    hasMore: false,
  })
}
