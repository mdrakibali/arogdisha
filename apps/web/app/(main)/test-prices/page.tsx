import { TestDirectoryResults } from "@/components/tests/test-directory-client"
import { directoryQuery, queryValue, type RouteQuery } from "@/lib/route-query"
import { getTests } from "@/services/test-price.service"
import { getUpazilas } from "@/services/directory-lookups.service"

export const metadata = {
  title: "পরীক্ষার নাম খুঁজুন | আরোগদিশা",
  description:
    "প্রকাশিত মূল্য তুলনার জন্য ঠাকুরগাঁও জেলার মানসম্মত মেডিকেল পরীক্ষার তালিকা দেখুন।",
} as const

export default async function DirectoryPage({
  searchParams,
}: {
  searchParams: Promise<RouteQuery>
}) {
  const query = await searchParams
  const filters = directoryQuery(query)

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
