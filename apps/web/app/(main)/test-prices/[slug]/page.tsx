import { z } from "zod"

import { TestPriceComparison } from "@/components/tests/test-price-comparison-client"
import { directoryQuery, queryValue, type RouteQuery } from "@/lib/route-query"
import { getUpazilas } from "@/services/directory-lookups.service"
import { getTest, getTestPrices } from "@/services/test-price.service"

interface TestPriceDetailPageProps {
  readonly params: Promise<{ slug: string }>
  readonly searchParams: Promise<RouteQuery>
}

export async function generateMetadata({ params }: TestPriceDetailPageProps) {
  const test = await getTest((await params).slug)
  return { title: `${test.name} পরীক্ষার মূল্য তুলনা | আরোগদিশা` }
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
  return (
    <TestPriceComparison
      key={JSON.stringify(query)}
      test={test}
      result={result}
      upazilas={upazilas}
      pathname={`/test-prices/${encodeURIComponent(slug)}`}
      query={{ ...query, upazila, sort, order, facilityId, published }}
    />
  )
}
