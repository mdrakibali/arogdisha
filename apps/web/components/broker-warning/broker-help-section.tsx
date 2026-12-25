import { Phone } from "lucide-react"
import type { EmergencyContactItem } from "@arogdisha/contracts"
import { toBengaliNumber } from "@arogdisha/utils"

import { BROKER_HELP_STEPS } from "@/constants/broker-warning.constant"
import { phoneHref } from "@/lib/public-display"
import { LinkButton } from "@arogdisha/ui/components/ui/button"

const HELP_CATEGORIES = ["national_emergency", "police", "health_office"]

export function BrokerHelpSection({
  contacts,
}: {
  contacts: readonly EmergencyContactItem[]
}) {
  const helpful = contacts.filter((contact) =>
    HELP_CATEGORIES.includes(contact.category),
  )
  return (
    <section
      aria-labelledby="broker-help-heading"
      className="bg-muted py-9 md:py-12"
    >
      <div className="container grid gap-8 lg:grid-cols-2">
        <div className="space-y-5">
          <h2
            id="broker-help-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            টাকা নিয়ে ফেললে বা ভয় দেখালে
          </h2>
          <ol className="space-y-5">
            {BROKER_HELP_STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
                  {toBengaliNumber(index + 1)}
                </span>
                <div className="space-y-0.5">
                  <h3 className="text-lg font-semibold text-primary">
                    {step.title}
                  </h3>
                  <p className="text-base text-foreground">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <ul className="grid content-start gap-3 sm:grid-cols-2">
          {helpful.map((contact) => {
            const dial = phoneHref(contact.phone)
            return dial ? (
              <li key={contact.id}>
                <LinkButton
                  href={dial}
                  variant="outline"
                  className="h-auto min-h-16 w-full justify-start gap-3 rounded-xl bg-card px-4 py-3 text-left whitespace-normal"
                >
                  <Phone
                    className="size-5 shrink-0 text-action"
                    aria-hidden="true"
                  />
                  <span>
                    <span className="block text-base font-semibold text-primary">
                      {contact.title}
                    </span>
                    <span className="block text-base text-muted-foreground">
                      {toBengaliNumber(contact.phone)}
                    </span>
                  </span>
                </LinkButton>
              </li>
            ) : null
          })}
        </ul>
      </div>
    </section>
  )
}
