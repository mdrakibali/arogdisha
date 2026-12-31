import type { Metadata } from "next"
import { z } from "zod"

import { JsonLd } from "@/components/shared/json-ld"
import { TestPriceComparison } from "@/components/tests/test-price-comparison-client"
import { directoryQuery, queryValue, type RouteQuery } from "@/lib/route-query"
import { breadcrumbJsonLd, publicPageMetadata } from "@/lib/seo"
import { getUpazilas } from "@/services/directory-lookups.service"
import { getTest, getTestPrices } from "@/services/test-price.service"

interface TestPriceDetailPageProps {
  readonly params: Promise<{ slug: string }>
  readonly searchParams: Promise<RouteQuery>
}

export async function generateMetadata({
  params,
}: TestPriceDetailPageProps): Promise<Metadata> {
  const { slug } = await params
  const test = await getTest(slug)
  return publicPageMetadata({
    title: `${test.name} টেস্টের দাম তুলনা | আরোগদিশা`,
    description: `ঠাকুরগাঁওয়ের ক্লিনিক ও সরকারি হাসপাতালে ${test.name} টেস্টের প্রকাশিত দাম তুলনা করুন।`,
    path: `/test-prices/${encodeURIComponent(slug)}`,
  })
}

export default async function TestPriceDetailPage({
  params,
  searchParams,
}: TestPriceDetailPageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams])
  const { page, limit, upazila } = directoryQuery(query)
  const sort = queryValue(query.sort) === "facility" ? "facility" : "price"
  const facilityId = z.uuid().safeParse(queryValue(query.facilityId)).data
  const order = queryValue(query.order) === "desc" ? "desc" : "asc"
  const published = queryValue(query.published) === "yes" ? "yes" : undefined
  const test = await getTest(slug)
  const [upazilas, result] = await Promise.all([
    getUpazilas(),
    getTestPrices(test.id, {
      page,
      limit,
      upazila,
      sort,
      order,
      facilityId,
      published,
    }),
  ])
  const breadcrumb = breadcrumbJsonLd([
    { name: "হোম", path: "/" },
    { name: "টেস্টের দাম", path: "/test-prices" },
    { name: test.name, path: `/test-prices/${encodeURIComponent(slug)}` },
  ])
  return (
    <>
      {breadcrumb ? <JsonLd data={breadcrumb} /> : null}
      <TestPriceComparison
        key={JSON.stringify(query)}
        test={test}
        result={result}
        upazilas={upazilas}
        pathname={`/test-prices/${encodeURIComponent(slug)}`}
        query={{ ...query, upazila, sort, order, facilityId, published }}
      />
    </>
  )
}
