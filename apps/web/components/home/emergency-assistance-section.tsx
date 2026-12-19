import Link from "next/link"
import { ArrowRight, PhoneCall } from "lucide-react"

import type { EmergencyContactItem } from "@arogdisha/contracts"
import { phoneHref } from "@/lib/public-display"

export function EmergencyAssistanceSection({
  contacts,
}: {
  contacts: EmergencyContactItem[]
}) {
  return (
    <section
      aria-labelledby="emergency-heading"
      className="bg-muted py-12 md:py-16"
    >
      <div className="container space-y-8">
        <div className="mx-auto max-w-2xl space-y-2 text-center">
          <h2
            id="emergency-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            প্রয়োজনে সঠিক যোগাযোগ
          </h2>
          <p className="text-base text-muted-foreground sm:text-lg">
            জরুরি পরিস্থিতিতে যোগাযোগের নম্বর ও সরকারি সহায়তার পথ খুঁজে নিন।
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {contacts.map((contact) => {
            const href = phoneHref(contact.phone)
            if (!href) return null
            return (
              <Link
                key={contact.id}
                href={href}
                className="group flex flex-col justify-between gap-4 rounded-2xl border border-border bg-background p-6 transition-colors hover:border-action/50 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
              >
                <div className="space-y-3">
                  <span className="flex size-12 items-center justify-center rounded-xl bg-accent">
                    {
                      <PhoneCall
                        className="size-6 text-action"
                        aria-hidden="true"
                      />
                    }
                  </span>
                  <h3 className="text-xl font-semibold text-primary">
                    {contact.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                    {[contact.phone, contact.upazilaName]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-action group-hover:underline">
                  <span>বিস্তারিত দেখুন</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </span>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
