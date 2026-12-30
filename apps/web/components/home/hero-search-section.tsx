import Form from "next/form"
import Link from "next/link"
import { Search } from "lucide-react"

import { Illustration } from "@/components/shared/illustration"
import { HERO_QUICK_LINKS } from "@/constants/home.constant"
import { Button } from "@arogdisha/ui/components/ui/button"
import { Input } from "@arogdisha/ui/components/ui/input"

export function HeroSearchSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="overflow-hidden bg-accent"
    >
      <div className="container grid items-end gap-x-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div className="space-y-4 self-center pt-7 pb-5 sm:pt-10 lg:py-14">
          <h1
            id="hero-heading"
            className="text-[2rem] font-bold leading-[1.3] text-primary sm:text-5xl sm:leading-[1.3] lg:text-[3.25rem]"
          >
            স্বাস্থ্যসেবার তথ্য,
            <br />
            এখন আরও সহজে।
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-foreground sm:text-lg">
            ডাক্তার, হাসপাতাল, ক্লিনিক, পরীক্ষার খরচ ও ব্লাড ব্যাংকের তথ্য খুঁজুন। যাওয়ার
            আগে জেনে নিন সময়সূচি, ঠিকানা ও মানুষের অভিজ্ঞতা।
          </p>

          <Form
            action="/search"
            role="search"
            aria-label="স্বাস্থ্যসেবা অনুসন্ধান"
            className="flex max-w-xl items-center gap-2 rounded-2xl border border-action/30 bg-background p-2 shadow-sm focus-within:border-action"
          >
            <Search
              className="ml-2 size-5 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              name="q"
              aria-label="হাসপাতাল, ক্লিনিক বা পরীক্ষা খুঁজুন"
              placeholder="হাসপাতাল, ক্লিনিক বা পরীক্ষা খুঁজুন"
              className="h-12 min-w-0 flex-1 border-0 bg-transparent! px-1 text-base shadow-none! focus-visible:ring-0 sm:text-lg"
            />
            <Button
              type="submit"
              variant="action"
              size="lg"
              className="h-12 rounded-xl px-5 sm:px-8"
            >
              খুঁজুন
            </Button>
          </Form>

          <ul className="flex flex-wrap gap-2" aria-label="দ্রুত শুরু করুন">
            {HERO_QUICK_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex min-h-11 items-center rounded-full border border-action/30 bg-background px-4 text-base font-medium text-primary transition-colors hover:border-action hover:text-action focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <Illustration
          name="home-hero"
          alt="দিশা এক দাদি ও নাতিকে ফোনে ডাক্তার ও হাসপাতালের পথ দেখাচ্ছে"
          priority
          className="h-auto w-full lg:-mr-10 lg:w-[calc(100%+2.5rem)] lg:max-w-none"
        />
      </div>
    </section>
  )
}
