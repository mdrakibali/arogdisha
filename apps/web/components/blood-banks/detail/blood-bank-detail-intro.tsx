import Link from "next/link"
import { PageBreadcrumb } from "@arogdisha/ui/components/common/page-breadcrumb"

type BloodBankDetailIntroProps = {
  readonly name: string
}

export function BloodBankDetailIntro({ name }: BloodBankDetailIntroProps) {
  return (
    <section
      aria-labelledby="blood-bank-detail-heading"
      className="bg-muted py-5 sm:py-9"
    >
      <div className="container space-y-2.5 sm:space-y-3">
        <PageBreadcrumb
          LinkComponent={Link}
          items={[
            { label: "হোম", href: "/" },
            { label: "ব্লাড ব্যাংক", href: "/blood-banks" },
            { label: "বিস্তারিত" },
          ]}
          backHref="/blood-banks"
          backLabel="সব ব্লাড ব্যাংক"
        />

        <h1
          id="blood-bank-detail-heading"
          className="text-2xl font-bold leading-snug text-primary sm:text-4xl"
        >
          {name}
        </h1>
        <p className="text-sm text-muted-foreground sm:text-lg">
          রক্ত পরিসঞ্চালন কেন্দ্রের প্রকাশিত যোগাযোগ ও সেবার তথ্য।
        </p>
      </div>
    </section>
  )
}
