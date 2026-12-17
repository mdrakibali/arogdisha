import type { Metadata } from "next"
import Link from "next/link"

import { CorrectionForm } from "@/components/corrections/correction-form"
import { lookupCorrectionTarget } from "@/lib/correction-lookup"

export const metadata: Metadata = {
  title: "তথ্য সংশোধন | আরোগদিশা",
  description:
    "ভুল বা পুরোনো স্বাস্থ্যসেবার তথ্য, পরীক্ষার মূল্য, সময়সূচি বা যোগাযোগ সংশোধনের অনুরোধ পাঠান।",
}

type CorrectionsPageProps = {
  readonly searchParams: Promise<{
    type?: string
    slug?: string
    name?: string
    field?: string
  }>
}

export default async function CorrectionsPage({
  searchParams,
}: CorrectionsPageProps) {
  const params = await searchParams
  const snapshot = lookupCorrectionTarget(params.type, params.slug)

  return (
    <>
      <section aria-labelledby="corrections-heading" className="bg-muted py-9">
        <div className="container space-y-3">
          <nav
            aria-label="ব্রেডক্রাম্ব"
            className="flex flex-wrap items-center gap-2 text-sm font-medium text-muted-foreground sm:text-base"
          >
            <Link href="/" className="rounded-sm hover:text-primary">
              হোম
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground">তথ্য সংশোধন</span>
          </nav>

          <h1
            id="corrections-heading"
            className="text-3xl font-bold leading-tight text-primary sm:text-4xl"
          >
            তথ্য সংশোধনের অনুরোধ
          </h1>
          <p className="text-base text-muted-foreground sm:text-lg">
            ভুল বা পুরোনো তথ্য, পরীক্ষার মূল্য, ডাক্তারের চেম্বার বা যোগাযোগের
            সংশোধন উৎসসহ পাঠান।
          </p>
        </div>
      </section>

      <section className="py-10">
        <div className="container grid items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <CorrectionForm
              defaultTargetType={params.type ?? "test-price"}
              defaultTargetName={params.name ?? ""}
              defaultFieldName={params.field ?? ""}
              snapshot={snapshot}
            />
          </div>

          <aside className="space-y-4 rounded-xl border border-border bg-muted p-6 lg:col-span-4">
            <h2 className="text-xl font-bold text-primary">
              সংশোধন কীভাবে যাচাই হয়?
            </h2>
            <ul className="space-y-2.5 text-sm text-muted-foreground sm:text-base">
              <li>১. অনুমোদনের আগে কোনো সংশোধন সরাসরি প্রকাশিত হয় না।</li>
              <li>২. পরীক্ষার মূল্য বা ফি-এর ক্ষেত্রে উৎস ও তারিখ উল্লেখ করুন।</li>
              <li>
                ৩. নতুন প্রতিষ্ঠান বা ডাক্তার যোগ করতে চাইলে{" "}
                <Link
                  href="/contribute"
                  className="font-medium text-action underline-offset-4 hover:underline"
                >
                  নতুন তথ্য দিন
                </Link>{" "}
                ব্যবহার করুন।
              </li>
            </ul>
          </aside>
        </div>
      </section>
    </>
  )
}
