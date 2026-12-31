import type { MetadataRoute } from "next"

import { FACILITY_PATHS } from "@/lib/nearby"
import { siteOrigin } from "@/lib/site-url"
import { getDoctors } from "@/services/doctor.service"
import { getAllFacilities } from "@/services/nearby.service"
import { getTests } from "@/services/test-price.service"

const STATIC_PATHS = [
  "",
  "/hospitals",
  "/hospital-guide",
  "/broker-warning",
  "/doctors",
  "/clinics",
  "/test-prices",
  "/blood-banks",
  "/blood-donation",
  "/blood-donation/card",
  "/community",
  "/assistant",
  "/pharmacies",
  "/ambulances",
  "/emergency",
  "/nearby",
  "/map",
  "/help",
  "/about",
  "/medical-disclaimer",
  "/privacy",
  "/terms",
]

async function getAllDoctorSlugs() {
  const slugs: string[] = []
  for (let page = 1, last = 1; page <= last; page += 1) {
    const result = await getDoctors({
      page,
      limit: 100,
      sort: "name",
      order: "asc",
    })
    slugs.push(...result.data.map((doctor) => doctor.slug))
    last = result.meta.totalPages
  }
  return slugs
}

/** Empty until the site has a public HTTPS address. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = siteOrigin()
  if (!origin) return []
  const [facilities, doctors, tests] = await Promise.all([
    getAllFacilities(),
    getAllDoctorSlugs(),
    getTests({ page: 1, limit: 100, sort: "name", order: "asc" }),
  ])
  return [
    ...STATIC_PATHS,
    ...facilities.map(
      (item) => `${FACILITY_PATHS[item.facilityType]}/${item.slug}`,
    ),
    ...doctors.map((slug) => `/doctors/${slug}`),
    ...tests.data.map((test) => `/test-prices/${test.slug}`),
  ].map((path) => ({ url: `${origin}${path}` }))
}
