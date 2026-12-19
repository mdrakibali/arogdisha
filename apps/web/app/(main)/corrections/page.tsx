import type { Metadata } from "next"
import Link from "next/link"

import { submitFullCorrectionAction } from "@/actions/correction.action"
import { CorrectionFullEditForm } from "@/components/corrections/correction-full-edit-form"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@arogdisha/ui/components/ui/tabs"
import { CorrectionForm } from "@/components/corrections/correction-form"
import { AccountAccessNotice } from "@/components/account/account-access-notice"
import { correctionFields } from "@/constants/contribution-fields.constant"
import { requireProfile } from "@/services/account.service"
import { getCorrectionTarget } from "@/services/correction.service"
import { AdminChamberInputSchema } from "@arogdisha/contracts"
import { PageBreadcrumb } from "@arogdisha/ui/components/common/page-breadcrumb"

export const metadata: Metadata = {
  title: "তথ্য সংশোধন | আরোগদিশা",
  description:
    "ভুল বা পুরোনো স্বাস্থ্যসেবার তথ্য, পরীক্ষার মূল্য, সময়সূচি বা যোগাযোগ সংশোধনের অনুরোধ পাঠান।",
}

type CorrectionsPageProps = {
  readonly searchParams: Promise<{
    type?: string
    slug?: string
    item?: string
    field?: string
  }>
}

export default async function CorrectionsPage({
  searchParams,
}: CorrectionsPageProps) {
  const params = await searchParams
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params))
    if (typeof value === "string") query.set(key, value)
  const session = await requireProfile(
    query.size ? `/corrections?${query}` : "/corrections",
  )
  if (session.status !== "active")
    return <AccountAccessNotice status={session.status} />
  const target = await getCorrectionTarget(
    params.type,
    params.slug,
    params.item,
  )
  const fields = target ? correctionFields[target.type] : []
  const values = Object.fromEntries(
    fields.flatMap((field) => {
      const value = target?.values[field]
      return typeof value === "string" ? [[field, value]] : []
    }),
  )
  const slots = AdminChamberInputSchema.shape.slots.safeParse(
    Array.isArray(target?.values.slots)
      ? target.values.slots.map(
          ({ weekday, startTimeDhaka, endTimeDhaka, isActive }) => ({
            weekday,
            startTimeDhaka,
            endTimeDhaka,
            isActive,
          }),
        )
      : [],
  )

  return (
    <>
      <section aria-labelledby="corrections-heading" className="bg-muted py-9">
        <div className="container space-y-3">
          <PageBreadcrumb
            items={[{ label: "হোম", href: "/" }, { label: "তথ্য সংশোধন" }]}
            backHref="/"
            backLabel="হোমে ফিরুন"
          />

          <h1
            id="corrections-heading"
            className="text-3xl font-bold leading-tight text-primary sm:text-4xl"
          >
            তথ্য সংশোধনের অনুরোধ
          </h1>
          <p className="text-base text-muted-foreground sm:text-lg">
            ভুল বা পুরোনো তথ্য, পরীক্ষার মূল্য, ডাক্তারের চেম্বার বা যোগাযোগের সংশোধন
            উৎসসহ পাঠান।
          </p>
        </div>
      </section>

      <section className="py-10">
        <div className="container grid items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {target ? (
              <Tabs
                defaultValue={
                  params.field || fields.length < 2 ? "quick" : "full"
                }
                className="space-y-4"
              >
                <TabsList aria-label="সংশোধনের ধরন" className="min-h-11">
                  {fields.length > 1 ? (
                    <TabsTrigger value="full" className="min-h-9 px-4">
                      সকল তথ্য সম্পাদনা
                    </TabsTrigger>
                  ) : null}
                  <TabsTrigger value="quick" className="min-h-9 px-4">
                    দ্রুত সংশোধন
                  </TabsTrigger>
                </TabsList>
                {fields.length > 1 ? (
                  <TabsContent value="full">
                    <CorrectionFullEditForm
                      action={submitFullCorrectionAction.bind(
                        null,
                        target.type,
                        target.id,
                        values,
                      )}
                      fields={fields}
                      name={target.name}
                      values={values}
                    />
                  </TabsContent>
                ) : null}
                <TabsContent value="quick">
                  <CorrectionForm
                    type={target.type}
                    id={target.id}
                    name={target.name}
                    values={values}
                    initialField={params.field}
                    slots={slots.data?.filter((slot) => slot.isActive) ?? []}
                  />
                </TabsContent>
              </Tabs>
            ) : (
              <div className="space-y-3 rounded-xl border border-border bg-card p-6">
                <h2 className="text-xl font-semibold text-primary">
                  প্রকাশিত রেকর্ড বেছে নিন
                </h2>
                <p>রেকর্ডের বিস্তারিত পৃষ্ঠায় সংশোধনের লিংকটি ব্যবহার করুন।</p>
                <Link href="/search" className="text-action underline">
                  স্বাস্থ্যসেবা খুঁজুন
                </Link>
              </div>
            )}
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
