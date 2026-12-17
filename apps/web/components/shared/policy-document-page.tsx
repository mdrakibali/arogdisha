import Link from "next/link"

export interface PolicySectionItem {
  readonly id: string
  readonly title: string
  readonly body: string
}

type PolicyDocumentPageProps = {
  readonly headingId: string
  readonly breadcrumbLabel: string
  readonly title: string
  readonly description: string
  readonly sections: readonly PolicySectionItem[]
  readonly noteText?: string
}

export function PolicyDocumentPage({
  headingId,
  breadcrumbLabel,
  title,
  description,
  sections,
  noteText = "নীতির বিস্তারিত জানতে সহায়তা কেন্দ্রে যোগাযোগ করুন।",
}: PolicyDocumentPageProps) {
  return (
    <>
      <section aria-labelledby={headingId} className="bg-muted py-9">
        <div className="container space-y-3">
          <nav
            aria-label="ব্রেডক্রাম্ব"
            className="flex flex-wrap items-center gap-2 text-sm font-medium text-muted-foreground sm:text-base"
          >
            <Link href="/" className="rounded-sm hover:text-primary">
              হোম
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground">{breadcrumbLabel}</span>
          </nav>

          <h1
            id={headingId}
            className="text-3xl font-bold leading-tight text-primary sm:text-4xl"
          >
            {title}
          </h1>
          <p className="text-base text-muted-foreground sm:text-lg">
            {description}
          </p>
        </div>
      </section>

      <section className="py-10">
        <div className="container grid items-start gap-8 lg:grid-cols-12">
          <aside
            aria-label="বিষয়বস্তু"
            className="rounded-xl border border-border bg-card p-5 lg:sticky lg:top-28 lg:col-span-4"
          >
            <h2 className="pb-3 text-lg font-bold text-primary sm:text-xl">
              বিষয়বস্তু
            </h2>
            <nav aria-label="পৃষ্ঠার অনুচ্ছেদ">
              <ul className="space-y-2.5">
                {sections.map((section) => (
                  <li key={section.id}>
                    <Link
                      href={`#${section.id}`}
                      className="block rounded-sm py-0.5 text-base font-medium text-action underline-offset-4 hover:underline"
                    >
                      {section.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          <div className="space-y-8 lg:col-span-8">
            {sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                aria-labelledby={`${section.id}-heading`}
                className="scroll-mt-28 space-y-3 border-b border-border pb-7"
              >
                <h2
                  id={`${section.id}-heading`}
                  className="text-2xl font-bold text-primary sm:text-3xl"
                >
                  {section.title}
                </h2>
                <p className="text-base leading-relaxed text-foreground sm:text-lg">
                  {section.body}
                </p>
              </section>
            ))}

            <p className="text-sm text-muted-foreground sm:text-base">
              {noteText}{" "}
              <Link
                href="/help"
                className="font-medium text-action underline-offset-4 hover:underline"
              >
                সহায়তা কেন্দ্র দেখুন
              </Link>
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
