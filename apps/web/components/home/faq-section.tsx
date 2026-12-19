"use client"

import { HOME_FAQ_ITEMS } from "@/constants/home.constant"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@arogdisha/ui/components/ui/accordion"

export function FaqSection() {
  return (
    <section
      aria-labelledby="faq-heading"
      className="bg-background py-12 md:py-16"
    >
      <div className="container space-y-6">
        <div className="mx-auto max-w-2xl space-y-2 text-center">
          <h2
            id="faq-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            সাধারণ জিজ্ঞাসা
          </h2>
          <p className="text-base text-muted-foreground sm:text-lg">
            তথ্য খোঁজা, রিভিউ দেওয়া ও তথ্য সংশোধন সম্পর্কে সাধারণ প্রশ্নের উত্তর।
          </p>
        </div>

        <Accordion className="space-y-3">
          {HOME_FAQ_ITEMS.map((item) => (
            <AccordionItem
              key={item.id}
              value={item.id}
              className="rounded-2xl border border-border bg-background px-5 py-1 not-last:border-b"
            >
              <AccordionTrigger className="py-4 text-base font-medium text-foreground hover:no-underline sm:text-lg">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="pb-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}
