import Link from "next/link"

import { HeroDecoration } from "@/components/home/hero-decoration"
import { HeroSearchBox } from "@/components/home/hero-search-box"
import { Illustration } from "@/components/shared/illustration"
import { HERO_QUICK_LINKS } from "@/constants/home.constant"

export function HeroSearchSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="overflow-hidden bg-accent"
    >
      <div className="container grid items-end gap-x-8 lg:min-h-[calc(100svh-6.375rem)] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-4 self-center pt-7 pb-5 sm:pt-10 lg:py-6">
          <h1
            id="hero-heading"
            className="text-[2rem] font-bold leading-[1.3] text-primary sm:text-5xl sm:leading-[1.3] lg:text-[3.25rem]"
          >
            স্বাস্থ্যসেবার তথ্য,
            <br />
            এখন আরও সহজে।
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-foreground sm:text-lg">
            আজ কোন ডাক্তার বসবেন, কোন সমস্যায় কাকে দেখাবেন, টেস্টের খরচ কত, রক্ত
            কোথায় পাবেন, যা জানতে চান লিখুন।
          </p>

          <HeroSearchBox />

          <ul
            className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:w-fit sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden"
            aria-label="দ্রুত শুরু করুন"
            data-tour="quick"
          >
            {HERO_QUICK_LINKS.map((item) => (
              <li key={item.href} className="shrink-0">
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

        <div className="relative lg:-mr-10 lg:w-[calc(100%+2.5rem)] 2xl:-mr-40 2xl:w-[calc(100%+10rem)]">
          <HeroDecoration />
          <Illustration
            name="home-hero"
            alt="দিশা এক দাদি ও নাতিকে ফোনে ডাক্তার ও হাসপাতালের পথ দেখাচ্ছে"
            priority
            className="relative h-auto w-full"
          />
        </div>
      </div>
    </section>
  )
}
