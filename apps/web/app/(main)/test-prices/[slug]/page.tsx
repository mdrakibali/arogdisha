import Link from "next/link"

import { TestPriceComparisonClient } from "@/components/tests/test-price-comparison-client"
import {
  ALL_MEDICAL_TESTS,
  findMedicalTestBySlug,
  getTestPriceComparisonRows,
} from "@/mocks/test.mock"

interface TestPriceDetailPageProps {
  readonly params: Promise<{ slug: string }>
  readonly searchParams?: Promise<{ area?: string }>
}

export function generateStaticParams() {
  return ALL_MEDICAL_TESTS.map((test) => ({ slug: test.slug }))
}

export async function generateMetadata({ params }: TestPriceDetailPageProps) {
  const { slug } = await params
  const test = findMedicalTestBySlug(slug)

  return {
    title: test
      ? `${test.shortName} পরীক্ষার মূল্য তুলনা | আরোগদিশা`
      : "পরীক্ষার মূল্য তুলনা | আরোগদিশা",
    description: test
      ? `${test.fullName} — ঠাকুরগাঁও জেলার ডায়াগনস্টিক ও ক্লিনিকের প্রকাশিত পরীক্ষার ফি তুলনা করুন।`
      : "প্রকাশিত মেডিকেল পরীক্ষার মূল্য তুলনা দেখুন।",
  }
}

export default async function TestPriceDetailPage({
  params,
  searchParams,
}: TestPriceDetailPageProps) {
  const { slug } = await params
  const resolvedSearchParams = searchParams ? await searchParams : undefined
  const test = findMedicalTestBySlug(slug)

  if (!test) {
    return (
      <section className="bg-background py-12">
        <div className="container flex flex-col gap-4">
          <h1 className="text-3xl font-bold text-primary">
            পরীক্ষাটি পাওয়া যায়নি
          </h1>
          <Link
            href="/test-prices"
            className="inline-flex min-h-11 w-fit items-center rounded-md px-2 text-action underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
          >
            পরীক্ষার তালিকায় ফিরে যান
          </Link>
        </div>
      </section>
    )
  }

  const rows = getTestPriceComparisonRows(test)

  return (
    <TestPriceComparisonClient
      test={test}
      rows={rows}
      initialArea={resolvedSearchParams?.area}
    />
  )
}

