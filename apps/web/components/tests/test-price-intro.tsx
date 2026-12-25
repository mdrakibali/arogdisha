import type { MedicalTestCatalogItem } from "@arogdisha/contracts"

import { PageBanner } from "@/components/shared/page-banner"

export function TestPriceIntro({
  test,
}: {
  readonly test: MedicalTestCatalogItem
}) {
  const shortName = test.shortName ?? test.name
  return (
    <PageBanner
      headingId="test-price-heading"
      title={`${shortName} পরীক্ষার খরচ`}
      description={`${test.name}: আগে সরকারি রেট, তারপর প্রতিষ্ঠানের প্রকাশিত দাম দেখুন।`}
      breadcrumbs={[
        { label: "হোম", href: "/" },
        { label: "পরীক্ষার মূল্য", href: "/test-prices" },
        { label: shortName },
      ]}
      illustration="banner-tests"
      compact
    />
  )
}
