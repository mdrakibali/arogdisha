import type { HospitalGuideData } from "@/types/hospital-guide.type"
import { LinkButton } from "@arogdisha/ui/components/ui/button"

interface GuideQuickContactsSectionProps {
  readonly guide: HospitalGuideData
}

export function GuideQuickContactsSection({
  guide,
}: GuideQuickContactsSectionProps) {
  return (
    <section
      aria-labelledby="guide-contacts-heading"
      className="bg-background py-10"
    >
      <div className="container space-y-5">
        <div className="space-y-1">
          <h2
            id="guide-contacts-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            {guide.contactsHeading}
          </h2>
          <p className="text-base text-muted-foreground sm:text-lg">
            {guide.contactsSubtitle}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {guide.quickLinks.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-background p-5"
            >
              <div className="space-y-1.5">
                <h3 className="text-xl font-semibold text-primary sm:text-2xl">
                  {item.title}
                </h3>
                <p className="text-base text-muted-foreground sm:text-lg">
                  {item.description}
                </p>
              </div>

              <div>
                <LinkButton
                  href={item.href}
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-48"
                >
                  {item.ctaLabel}
                </LinkButton>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

