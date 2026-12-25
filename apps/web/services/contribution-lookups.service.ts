import type { PaginationMeta } from "@arogdisha/contracts"

import { getClinics } from "./clinic.service"
import { getHospitals } from "./hospital.service"
import { getTests } from "./test-price.service"

async function collectCatalog<T>(
  getPage: (page: number) => Promise<{ data: T[]; meta: PaginationMeta }>,
) {
  const items: T[] = []
  for (let page = 1; ; page += 1) {
    const result = await getPage(page)
    items.push(...result.data)
    if (!result.meta.hasMore) return items
  }
}

export async function getContributionFacilityOptions() {
  const [hospitals, clinics] = await Promise.all([
    collectCatalog((page) => getHospitals({ page, limit: 100 })),
    collectCatalog((page) => getClinics({ page, limit: 100 })),
  ])
  return [...hospitals, ...clinics].map(({ id, name }) => ({
    value: id,
    label: name,
  }))
}

export async function getContributionTestOptions() {
  const catalog = await collectCatalog((page) => getTests({ page, limit: 100 }))
  return catalog.map(({ id, name }) => ({ value: id, label: name }))
}
