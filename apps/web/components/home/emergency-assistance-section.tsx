import Link from "next/link"
import { PhoneCall } from "lucide-react"

import type { EmergencyContactItem } from "@arogdisha/contracts"
import { phoneHref } from "@/lib/public-display"

export function EmergencyAssistanceSection({
  contacts,
}: {
  contacts: EmergencyContactItem[]
}) {
  return (
    <section
      data-tour="emergency-assistance"
      aria-labelledby="emergency-heading"
      className="bg-muted py-8 sm:py-12 md:py-16"
    >
      <div className="container space-y-5 sm:space-y-8">
        <div className="mx-auto max-w-2xl space-y-1.5 text-center sm:space-y-2">
          <h2
            id="emergency-heading"
            className="text-xl font-bold text-primary sm:text-3xl"
          >
            প্রয়োজনে সঠিক যোগাযোগ
          </h2>
          <p className="text-sm text-muted-foreground sm:text-lg">
            জরুরি পরিস্থিতিতে সরাসরি যোগাযোগের নম্বর খুঁজে নিন।
          </p>
        </div>

        <div className="grid gap-3.5 sm:gap-5 md:grid-cols-3">
          {contacts.map((contact) => {
            const href = phoneHref(contact.phone)
            if (!href) return null
            return (
              <Link
                key={contact.id}
                href={href}
                className="group flex items-center justify-between gap-4 rounded-lg border border-border bg-background p-4 transition-colors hover:border-action/50 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring sm:flex-col sm:items-start sm:p-5"
              >
                <div className="flex min-w-0 items-center gap-3 sm:flex-col sm:items-start">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-accent">
                    <PhoneCall
                      className="size-5 text-action"
                      aria-hidden="true"
                    />
                  </span>
                  <div className="min-w-0 space-y-0.5">
                    <h3 className="truncate text-base font-semibold text-primary sm:text-lg">
                      {contact.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {[contact.phone, contact.upazilaName]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-primary group-hover:bg-action group-hover:text-action-foreground sm:mt-1 sm:text-sm">
                  কল করুন
                </span>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
