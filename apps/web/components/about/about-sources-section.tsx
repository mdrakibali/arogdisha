import {
  TRANSPARENCY_SOURCES,
  VERIFICATION_STATUSES,
} from "@/constants/pages.constant"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { LinkButton } from "@arogdisha/ui/components/ui/button"

export function AboutSourcesSection() {
  return (
    <section
      id="sources"
      aria-labelledby="sources-heading"
      className="scroll-mt-24 bg-muted py-10"
    >
      <div className="container grid gap-10 lg:grid-cols-2">
        <div className="space-y-5">
          <div className="space-y-1.5">
            <h2
              id="sources-heading"
              className="text-2xl font-bold text-primary sm:text-3xl"
            >
              কোন তথ্য কোথা থেকে আসে
            </h2>
            <p className="text-base text-muted-foreground sm:text-lg">
              উৎস থাকলেই তথ্য আজও ঠিক আছে, এমন নয়। যাওয়ার আগে ফোনে মিলিয়ে নিন।
            </p>
          </div>
          <dl className="divide-y divide-border border-y border-border">
            {TRANSPARENCY_SOURCES.map((item) => (
              <div key={item.id} className="space-y-0.5 py-4">
                <dt className="text-lg font-semibold text-primary">
                  {item.title}
                </dt>
                <dd className="text-base text-foreground">
                  {item.description}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="space-y-5">
          <h2 className="text-2xl font-bold text-primary sm:text-3xl">
            তথ্যের পাশের চিহ্ন কী বোঝায়
          </h2>
          <ul className="space-y-4">
            {VERIFICATION_STATUSES.map((status) => (
              <li key={status.label} className="space-y-1.5">
                <Badge
                  variant="secondary"
                  className={`h-9 rounded-md px-4 text-sm font-semibold ${status.tone}`}
                >
                  {status.label}
                </Badge>
                <p className="text-base text-foreground sm:text-lg">
                  {status.description}
                </p>
              </li>
            ))}
          </ul>
          <LinkButton href="/corrections" variant="action" size="lg">
            ভুল তথ্য জানান
          </LinkButton>
        </div>
      </div>
    </section>
  )
}
