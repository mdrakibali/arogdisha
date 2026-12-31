import type { Metadata } from "next"
import { TestDirectoryResults } from "@/components/tests/test-directory-client"
import { directoryQuery, queryValue, type RouteQuery } from "@/lib/route-query"
import { publicPageMetadata } from "@/lib/seo"
import { getTests } from "@/services/test-price.service"
import { getUpazilas } from "@/services/directory-lookups.service"

export function generateMetadata(): Metadata {
  return publicPageMetadata({
    title: "টেস্টের সরকারি রেট ও ক্লিনিকের দাম | আরোগদিশা",
    description:
      "রক্তের টেস্ট, এক্স-রে, আলট্রাসনোগ্রাম, ইসিজি ও সিটি স্ক্যানের সরকারি রেট এবং ঠাকুরগাঁওয়ের ক্লিনিকের প্রকাশিত দাম।",
    path: "/test-prices",
  })
}

export default async function DirectoryPage({
  searchParams,
}: {
  searchParams: Promise<RouteQuery>
}) {
  const query = await searchParams
  // The whole catalogue fits on one page, so people can scan every price.
  const filters = { ...directoryQuery(query), limit: 100 }

  const categoryValue = queryValue(query.category)
  const category =
    categoryValue === "blood" ||
    categoryValue === "imaging" ||
    categoryValue === "other"
      ? categoryValue
      : undefined
  const order = queryValue(query.order) === "desc" ? "desc" : "asc"
  const sort = queryValue(query.sort) === "category" ? "category" : "name"
  const [result, upazilas] = await Promise.all([
    getTests({ ...filters, category, sort, order }),
    getUpazilas(),
  ])
  return (
    <TestDirectoryResults
      key={JSON.stringify(query)}
      items={result.data}
      meta={result.meta}
      query={{ ...query, category, sort, order }}
      upazilas={upazilas}
    />
  )
}
