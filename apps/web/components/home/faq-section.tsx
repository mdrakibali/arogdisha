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
      className="bg-background py-8 sm:py-12 md:py-16"
    >
      <div className="container space-y-4 sm:space-y-6">
        <div className="mx-auto max-w-2xl space-y-1.5 text-center sm:space-y-2">
          <h2
            id="faq-heading"
            className="text-xl font-bold text-primary sm:text-3xl"
          >
            সাধারণ জিজ্ঞাসা
          </h2>
          <p className="text-sm text-muted-foreground sm:text-lg">
            তথ্য খোঁজা, রিভিউ দেওয়া ও তথ্য সংশোধন সম্পর্কে সাধারণ প্রশ্নের উত্তর।
          </p>
        </div>

        <Accordion className="space-y-2.5 sm:space-y-3">
          {HOME_FAQ_ITEMS.map((item) => (
            <AccordionItem
              key={item.id}
              value={item.id}
              className="rounded-lg border border-border bg-background px-4 py-0.5 not-last:border-b sm:px-5 sm:py-1"
            >
              <AccordionTrigger className="py-3.5 text-left text-[15px] font-medium text-foreground hover:no-underline sm:py-4 sm:text-lg">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="pb-3.5 text-sm leading-relaxed text-muted-foreground sm:pb-4 sm:text-base">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}
