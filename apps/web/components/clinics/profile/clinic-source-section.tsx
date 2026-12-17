import Link from "next/link"

type ClinicSourceSectionProps = {
  readonly isDemo: boolean
}

export function ClinicSourceSection({ isDemo }: ClinicSourceSectionProps) {
  return (
    <section
      aria-labelledby="clinic-source-heading"
      className="bg-background py-8"
    >
      <div className="container flex flex-col gap-2">
        <h2
          id="clinic-source-heading"
          className="text-lg font-semibold text-primary"
        >
          তথ্যের উৎস
        </h2>
        <p className="text-base text-muted-foreground">
          {isDemo
            ? "নাম, কোড, উপজেলা ও ইমেইল: DGHS Facility Registry। মূল্য, ফোন, সময়সূচি ও রিভিউ: UI ডেমো।"
            : "যাচাইকৃত উৎস সংযুক্ত হলে এখানে প্রকাশ করা হবে।"}
        </p>
        <Link
          href="https://hris.mohfw.gov.bd/public/facility-registry/"
          target="_blank"
          rel="noopener noreferrer"
          className="w-fit text-action underline-offset-4 hover:underline"
        >
          DGHS Facility Registry
        </Link>
      </div>
    </section>
  )
}
