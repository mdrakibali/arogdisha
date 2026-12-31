import Link from "next/link"
import { PageBreadcrumb } from "@arogdisha/ui/components/common/page-breadcrumb"

type PharmacyDetailIntroProps = {
  readonly name: string
}

export function PharmacyDetailIntro({ name }: PharmacyDetailIntroProps) {
  return (
    <section
      aria-labelledby="pharmacy-detail-heading"
      className="bg-muted py-5 sm:py-9"
    >
      <div className="container space-y-2.5 sm:space-y-3">
        <PageBreadcrumb
          LinkComponent={Link}
          items={[
            { label: "হোম", href: "/" },
            { label: "ফার্মেসি", href: "/pharmacies" },
            { label: "ফার্মেসির তথ্য" },
          ]}
          backHref="/pharmacies"
          backLabel="সব ফার্মেসি"
        />

        <h1
          id="pharmacy-detail-heading"
          className="text-2xl font-bold leading-snug text-primary sm:text-4xl"
        >
          {name}
        </h1>
        <p className="text-sm text-muted-foreground sm:text-lg">
          ঠিকানা, খোলার সময়, রেজিস্ট্রেশন ও যোগাযোগ।
        </p>
      </div>
    </section>
  )
}
