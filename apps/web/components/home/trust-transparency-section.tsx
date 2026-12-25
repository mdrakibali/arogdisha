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
      className="border-t border-border bg-muted py-8 sm:py-10 md:py-12"
    >
      <div className="container space-y-6 sm:space-y-8">
        <div className="mx-auto max-w-2xl space-y-1.5 text-center sm:space-y-2">
          <h2
            id="trust-heading"
            className="text-xl font-bold text-primary sm:text-3xl"
          >
            তথ্য জানুন, যাচাই করে সিদ্ধান্ত নিন
          </h2>
          <p className="text-sm text-muted-foreground sm:text-lg">
            প্রকাশিত তথ্যের উৎস, যাচাইয়ের অবস্থা ও সর্বশেষ হালনাগাদের তারিখ দেখুন।
          </p>
        </div>

        <div className="grid gap-4 sm:gap-6 md:grid-cols-3">
          {HOME_TRUST_PILLARS.map((pillar) => (
            <div
              key={pillar.id}
              className="flex items-start gap-3.5 rounded-lg p-1 sm:flex-col sm:gap-3 sm:p-4"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent sm:size-12">
                {renderTrustIcon(pillar.icon)}
              </span>
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-primary sm:text-xl">
                  {pillar.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {pillar.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:pt-6">
          <p className="text-xs text-muted-foreground sm:text-base">
            আরোগদিশা একটি স্বাধীন নাগরিক উদ্যোগ; সরকারি হাসপাতালের অফিসিয়াল
            ওয়েবসাইট নয়।
          </p>
          <LinkButton
            href="/about#sources"
            variant="outline"
            size="lg"
            className="min-h-11 w-full rounded-lg sm:w-auto"
          >
            তথ্যের স্বচ্ছতা
          </LinkButton>
        </div>
      </div>
    </section>
  )
}
