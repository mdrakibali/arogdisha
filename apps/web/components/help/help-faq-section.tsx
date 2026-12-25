import { FAQ_ITEMS } from "@/constants/pages.constant"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@arogdisha/ui/components/ui/accordion"

export function HelpFaqSection() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-list-heading"
      className="scroll-mt-24 bg-muted py-10"
    >
      <div className="container space-y-5">
        <h2
          id="faq-list-heading"
          className="text-2xl font-bold text-primary sm:text-3xl"
        >
          সাধারণ জিজ্ঞাসা
        </h2>
        <Accordion multiple className="space-y-4">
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
  )
}
