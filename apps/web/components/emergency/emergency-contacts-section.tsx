import Link from "next/link"
import { Phone } from "lucide-react"
import type { EmergencyContactItem } from "@arogdisha/contracts"

import { freshnessLabel, phoneHref } from "@/lib/public-display"
import { LinkButton } from "@arogdisha/ui/components/ui/button"

export function EmergencyContactsSection({
  contacts,
}: {
  contacts: EmergencyContactItem[]
}) {
  return (
    <section aria-labelledby="national-helplines-heading" className="py-10">
      <div className="container">
        <h2 id="national-helplines-heading" className="sr-only">
          প্রকাশিত জরুরি যোগাযোগ
        </h2>
        <div className="grid gap-6 md:grid-cols-2">
          {!contacts.length ? <p>প্রকাশিত জরুরি যোগাযোগ পাওয়া যায়নি।</p> : null}
          {contacts.map((helpline) => {
            const dial = phoneHref(helpline.phone)
            return (
              <article
                key={helpline.id}
                className="flex flex-col items-start gap-4 rounded-xl border border-border bg-card p-6"
              >
                <div className="space-y-1">
                  <h3 className="text-2xl font-bold text-primary">
                    {helpline.title}
                  </h3>
                  <p className="text-base text-muted-foreground sm:text-lg">
                    {helpline.upazilaName ?? "জাতীয় সেবা"}
                  </p>
                </div>

                <p className="text-4xl font-extrabold tracking-tight text-destructive sm:text-5xl">
                  {helpline.phone}
                </p>

                <p className="text-sm text-muted-foreground">
                  {[
                    helpline.sourceName,
                    freshnessLabel(helpline.lastVerifiedAt, helpline.isStale),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                {dial ? (
                  <LinkButton
                    href={dial}
                    variant="action"
                    size="lg"
                    className="w-full gap-2 text-sm sm:w-44 sm:text-base"
                  >
                    <Phone className="size-4" aria-hidden="true" />
                    <span>ফোন করুন</span>
                  </LinkButton>
                ) : null}
                <Link
                  href={`/corrections?type=emergency_contact&item=${encodeURIComponent(helpline.id)}`}
                  className="text-sm text-action underline"
                >
                  তথ্য সংশোধন
                </Link>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
