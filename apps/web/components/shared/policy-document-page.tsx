import { Check, ChevronDown } from "lucide-react"

import { LinkButton } from "@/components/shared/link-button"
import { PageBanner } from "@/components/shared/page-banner"
import type { PolicyDocument, PolicySection } from "@/types/policy.type"

const POLICY_PAGES = [
  { href: "/terms", label: "ব্যবহারের শর্ত" },
  { href: "/privacy", label: "প্রাইভেসি পলিসি" },
  { href: "/medical-disclaimer", label: "চিকিৎসা সংক্রান্ত ঘোষণা" },
  { href: "/help", label: "হেল্প সেন্টার" },
] as const

const dayLabel = (day: string) =>
  new Intl.DateTimeFormat("bn-BD", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${day}T00:00:00Z`))

function SectionLinks({
  sections,
}: {
  readonly sections: readonly PolicySection[]
}) {
  return (
    <ul>
      {sections.map((section) => (
        <li key={section.id}>
          <a
            href={`#${section.id}`}
            className="flex min-h-11 items-center rounded-lg px-3 text-base font-medium text-foreground transition-colors hover:bg-muted hover:text-primary focus-visible:bg-accent focus-visible:outline-none"
          >
            {section.title}
          </a>
        </li>
      ))}
    </ul>
  )
}

export function PolicyDocumentPage({
  path,
  document: { title, description, updatedOn, summary, sections },
}: {
  readonly path: (typeof POLICY_PAGES)[number]["href"]
  readonly document: PolicyDocument
}) {
  return (
    <>
      <PageBanner
        headingId="policy-heading"
        title={title}
        description={description}
        breadcrumbs={[{ label: "হোম", href: "/" }, { label: title }]}
        illustration="banner-help"
        compact
      />

      <div className="container space-y-8 py-8 sm:py-10">
        <section
          aria-labelledby="policy-summary-heading"
          className="space-y-4 rounded-2xl border border-border bg-accent/50 p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2
              id="policy-summary-heading"
              className="text-xl font-bold text-primary sm:text-2xl"
            >
              এক নজরে
            </h2>
            <p className="text-sm text-muted-foreground">
              শেষ আপডেট: <time dateTime={updatedOn}>{dayLabel(updatedOn)}</time>
            </p>
          </div>
          <ul className="grid gap-x-8 gap-y-3 md:grid-cols-2">
            {summary.map((line) => (
              <li
                key={line}
                className="flex items-start gap-3 text-base text-foreground sm:text-lg"
              >
                <Check
                  className="mt-1 size-5 shrink-0 text-action"
                  aria-hidden="true"
                />
                {line}
              </li>
            ))}
          </ul>
        </section>

        <div className="grid items-start gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10">
          <nav
            aria-label="এই পেজের বিষয়"
            className="rounded-xl border border-border bg-card lg:sticky lg:top-36 lg:max-h-[calc(100dvh-10rem)] lg:overflow-y-auto"
          >
            <details className="group lg:hidden">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-4 text-base font-bold text-primary [&::-webkit-details-marker]:hidden">
                এই পেজে যা আছে
                <ChevronDown
                  className="size-5 transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <div className="px-1 pb-2">
                <SectionLinks sections={sections} />
              </div>
            </details>
            <div className="hidden p-2 lg:block">
              <p className="px-3 pt-2 pb-1 text-base font-bold text-primary">
                এই পেজে যা আছে
              </p>
              <SectionLinks sections={sections} />
            </div>
          </nav>

          <div className="space-y-8">
            <div className="divide-y divide-border rounded-2xl border border-border bg-card px-5 sm:px-8">
              {sections.map((section) => (
                <section
                  key={section.id}
                  id={section.id}
                  aria-labelledby={`${section.id}-heading`}
                  className="scroll-mt-28 space-y-3 py-6 sm:py-7"
                >
                  <h2
                    id={`${section.id}-heading`}
                    className="text-xl font-bold text-primary sm:text-2xl"
                  >
                    {section.title}
                  </h2>
                  <p className="max-w-prose text-base leading-relaxed text-foreground sm:text-lg">
                    {section.body}
                  </p>
                  {section.points ? (
                    <ul className="max-w-prose list-disc space-y-2 pl-5 text-base leading-relaxed text-foreground marker:text-action sm:text-lg">
                      {section.points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  ) : null}
                </section>
              ))}
            </div>

            <nav aria-label="অন্য নিয়মের পেজ" className="flex flex-wrap gap-3">
              {POLICY_PAGES.filter((page) => page.href !== path).map((page) => (
                <LinkButton
                  key={page.href}
                  href={page.href}
                  variant="outline"
                  size="lg"
                  className="text-primary"
                >
                  {page.label}
                </LinkButton>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </>
  )
}
