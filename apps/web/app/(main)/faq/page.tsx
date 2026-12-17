import type { Metadata } from "next"
import Link from "next/link"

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

const FAQ_ITEMS = [
  {
    id: "gov-website",
    question: "আরোগদিশা কি সরকারি হাসপাতালের ওয়েবসাইট?",
    answer: "না। এটি স্বাধীন নাগরিক স্বাস্থ্যতথ্য উদ্যোগ।",
  },
  {
    id: "account-required",
    question: "তথ্য দেখতে কি অ্যাকাউন্ট লাগবে?",
    answer: "না। তথ্য দেখা ও অনুসন্ধান সবার জন্য উন্মুক্ত।",
  },
  {
    id: "test-price-certainty",
    question: "পরীক্ষার মূল্য কি নিশ্চিত?",
    answer: "প্রকাশিত মূল্য পরিবর্তন হতে পারে। প্রতিষ্ঠান থেকে নিশ্চিত করুন।",
  },
  {
    id: "report-wrong-info",
    question: "ভুল তথ্য কীভাবে জানাব?",
    answer: "তথ্য সংশোধনের মাধ্যমে উৎসসহ অনুরোধ পাঠান।",
  },
  {
    id: "submit-review",
    question: "মতামত দিতে কী লাগবে?",
    answer: "Google দিয়ে প্রবেশ করে মতামত জমা দিন।",
  },
  {
    id: "android-app",
    question: "অ্যান্ড্রয়েড অ্যাপ কোথায় পাব?",
    answer: "প্রস্তুত হলে এই ওয়েবসাইটের ডাউনলোড পেজে প্রকাশ করা হবে।",
  },
] as const

export default function FaqPage() {
  return (
    <>
      <section aria-labelledby="faq-heading" className="bg-muted py-9">
        <div className="container space-y-3">
          <nav
            aria-label="ব্রেডক্রাম্ব"
            className="flex flex-wrap items-center gap-2 text-sm font-medium text-muted-foreground sm:text-base"
          >
            <Link href="/" className="rounded-sm hover:text-primary">
              হোম
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground">সাধারণ জিজ্ঞাসা</span>
          </nav>

          <h1
            id="faq-heading"
            className="text-3xl font-bold leading-tight text-primary sm:text-4xl"
          >
            সাধারণ জিজ্ঞাসা
          </h1>
          <p className="text-base text-muted-foreground sm:text-lg">
            আরোগদিশা ব্যবহার সম্পর্কে প্রয়োজনীয় উত্তর।
          </p>
        </div>
      </section>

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

