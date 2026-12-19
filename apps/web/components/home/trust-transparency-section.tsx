import { FlaskConical, HelpCircle, ShieldCheck } from "lucide-react"

import { HOME_TRUST_PILLARS } from "@/constants/home.constant"
import type { TrustPillarItem } from "@/types/home.type"
import { LinkButton } from "@arogdisha/ui/components/ui/button"

function renderTrustIcon(icon: TrustPillarItem["icon"]) {
  const iconClass = "size-6 text-action"
  switch (icon) {
    case "shield":
      return <ShieldCheck className={iconClass} aria-hidden="true" />
    case "flask":
      return <FlaskConical className={iconClass} aria-hidden="true" />
    case "help":
      return <HelpCircle className={iconClass} aria-hidden="true" />
  }
}

export function TrustTransparencySection() {
  return (
    <section
      aria-labelledby="trust-heading"
      className="border-t border-border bg-muted py-10 md:py-12"
    >
      <div className="container space-y-8">
        <div className="mx-auto max-w-2xl space-y-2 text-center">
          <h2
            id="trust-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            তথ্য জানুন, যাচাই করে সিদ্ধান্ত নিন
          </h2>
          <p className="text-base text-muted-foreground sm:text-lg">
            প্রকাশিত তথ্যের উৎস, যাচাইয়ের অবস্থা ও সর্বশেষ হালনাগাদের তারিখ দেখুন।
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {HOME_TRUST_PILLARS.map((pillar) => (
            <div
              key={pillar.id}
              className="flex flex-col gap-3 rounded-2xl p-4"
            >
              <span className="flex size-12 items-center justify-center rounded-xl bg-accent">
                {renderTrustIcon(pillar.icon)}
              </span>
              <h3 className="text-xl font-semibold text-primary">
                {pillar.title}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground sm:text-base">
            আরোগদিশা একটি স্বাধীন নাগরিক উদ্যোগ; সরকারি হাসপাতালের অফিসিয়াল
            ওয়েবসাইট নয়।
          </p>
          <LinkButton href="/transparency" variant="outline" size="lg">
            তথ্যের স্বচ্ছতা
          </LinkButton>
        </div>
      </div>
    </section>
  )
}
