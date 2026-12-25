import { PageBanner } from "@/components/shared/page-banner"
import type { Metadata } from "next"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@arogdisha/ui/components/ui/accordion"

export const metadata: Metadata = {
  title: "সাধারণ জিজ্ঞাসা | আরোগদিশা",
  description: "আরোগদিশা ব্যবহার সম্পর্কে প্রয়োজনীয় প্রশ্ন ও উত্তর।",
}

import { FAQ_ITEMS } from "@/constants/pages.constant"

export default function FaqPage() {
  return (
    <>
      <PageBanner
        headingId="faq-heading"
        title="সাধারণ জিজ্ঞাসা"
        description="আরোগদিশা ব্যবহার সম্পর্কে প্রয়োজনীয় উত্তর।"
        breadcrumbs={[{ label: "হোম", href: "/" }, { label: "সাধারণ জিজ্ঞাসা" }]}
        illustration="banner-help"
      />

      <section aria-labelledby="faq-list-heading" className="py-10">
        <div className="container space-y-4">
          <h2 id="faq-list-heading" className="sr-only">
            প্রশ্ন ও উত্তর
          </h2>

          <Accordion
            multiple
            defaultValue={FAQ_ITEMS.map((item) => item.id)}
            className="space-y-4"
          >
            {FAQ_ITEMS.map((item) => (
              <AccordionItem
                key={item.id}
                value={item.id}
                className="rounded-xl border border-border bg-card px-5 py-1"
              >
                <AccordionTrigger className="py-4 text-left text-lg font-bold text-primary hover:no-underline sm:text-xl">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="pb-4 text-base text-muted-foreground sm:text-lg">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
    </>
  )
}
