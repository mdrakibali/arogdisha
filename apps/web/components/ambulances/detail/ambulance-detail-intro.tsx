import Link from "next/link"
import { PageBreadcrumb } from "@arogdisha/ui/components/common/page-breadcrumb"

type AmbulanceDetailIntroProps = {
  readonly title: string
}

export function AmbulanceDetailIntro({ title }: AmbulanceDetailIntroProps) {
  return (
    <section
      aria-labelledby="ambulance-detail-heading"
      className="bg-muted py-5 sm:py-9"
    >
      <div className="container space-y-2.5 sm:space-y-3">
        <PageBreadcrumb
          LinkComponent={Link}
          items={[
            { label: "হোম", href: "/" },
            { label: "অ্যাম্বুলেন্স", href: "/ambulances" },
            { label: "বিস্তারিত" },
          ]}
          backHref="/ambulances"
          backLabel="সব অ্যাম্বুলেন্স"
        />

        <h1
          id="ambulance-detail-heading"
          className="text-2xl font-bold leading-snug text-primary sm:text-4xl"
        >
          {title}
        </h1>
        <p className="text-sm text-muted-foreground sm:text-lg">
          যোগাযোগ, সেবার এলাকা, গাড়ির ধরন ও প্রকাশিত ভাড়া।
        </p>
      </div>
    </section>
  )
}
