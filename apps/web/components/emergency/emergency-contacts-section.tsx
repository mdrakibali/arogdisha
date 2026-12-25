import Link from "next/link"
import { Phone } from "lucide-react"
import type { EmergencyContactItem } from "@arogdisha/contracts"

import { EmptyState } from "@/components/shared/empty-state"
import { CopyPhoneButton } from "@/components/shared/copy-phone-button"
import { freshnessLabel, phoneHref } from "@/lib/public-display"
import { LinkButton } from "@arogdisha/ui/components/ui/button"

export function EmergencyContactsSection({
  contacts,
}: {
  contacts: EmergencyContactItem[]
}) {
  return (
    <section
      aria-labelledby="national-helplines-heading"
      className="py-6 sm:py-10"
    >
      <div className="container">
        <h2 id="national-helplines-heading" className="sr-only">
          প্রকাশিত জরুরি যোগাযোগ
        </h2>
        <div className="grid gap-4 sm:gap-6 md:grid-cols-2">
          {!contacts.length ? (
            <div className="md:col-span-2">
              <EmptyState
                illustration="spot-error"
                title="নম্বরের তালিকা এখন দেখানো যাচ্ছে না"
                description="জরুরি হলে সরাসরি ৯৯৯, স্বাস্থ্য পরামর্শে ১৬২৬৩ নম্বরে কল করুন।"
              />
            </div>
          ) : null}
          {contacts.map((helpline) => {
            const dial = phoneHref(helpline.phone)
            return (
              <article
                key={helpline.id}
                className="flex flex-col items-start gap-3 rounded-lg border border-border bg-card p-4 sm:gap-4 sm:rounded-xl sm:p-6"
              >
                <div className="space-y-0.5">
                  <h3 className="text-lg font-bold text-primary sm:text-2xl">
                    {helpline.title}
                  </h3>
                  <p className="text-sm text-muted-foreground sm:text-base">
                    {helpline.upazilaName ?? "জাতীয় সেবা"}
                  </p>
                </div>

                <p className="text-3xl font-extrabold tracking-tight text-destructive sm:text-5xl">
                  {helpline.phone}
                </p>

                <p className="text-xs text-muted-foreground sm:text-sm">
                  {[
                    helpline.sourceName,
                    freshnessLabel(helpline.lastVerifiedAt, helpline.isStale),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>

                <div className="flex w-full flex-wrap items-center gap-2.5 pt-1 sm:w-auto">
                  {dial ? (
                    <LinkButton
                      href={dial}
                      variant="action"
                      size="lg"
                      className="min-h-11 flex-1 gap-2 rounded-lg text-sm sm:w-44 sm:flex-none sm:text-base"
                    >
                      <Phone className="size-4" aria-hidden="true" />
                      <span>কল করুন</span>
                    </LinkButton>
                  ) : null}
                  <CopyPhoneButton
                    phone={helpline.phone}
                    className="min-h-11 rounded-lg px-3.5 text-sm"
                  />
                  <Link
                    href={`/corrections?type=emergency_contact&item=${encodeURIComponent(helpline.id)}`}
                    className="inline-flex min-h-11 shrink-0 items-center rounded-lg px-3 text-sm font-medium text-action hover:bg-muted"
                  >
                    সংশোধন
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
