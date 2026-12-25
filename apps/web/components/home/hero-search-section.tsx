import Image from "next/image"
import Link from "next/link"
import { Search } from "lucide-react"

import { Button } from "@arogdisha/ui/components/ui/button"
import { Input } from "@arogdisha/ui/components/ui/input"

export function HeroSearchSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="bg-muted py-6 sm:py-10 md:py-[58px]"
    >
      <div className="container grid items-center gap-6 lg:grid-cols-2 lg:gap-10">
        <div className="space-y-3.5 sm:space-y-4">
          <h1
            id="hero-heading"
            className="text-[26px] font-bold leading-snug text-primary sm:text-4xl lg:text-5xl lg:leading-[1.35]"
          >
            স্বাস্থ্যসেবার তথ্য,
            <br />
            এখন আরও সহজে।
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-lg">
            ডাক্তার, হাসপাতাল, ক্লিনিক, পরীক্ষার খরচ ও ব্লাড ব্যাংকের তথ্য খুঁজুন। যাওয়ার
            আগে জেনে নিন সময়সূচি, ঠিকানা ও মানুষের অভিজ্ঞতা।
          </p>

          <form
            action="/search"
            method="get"
            role="search"
            aria-label="স্বাস্থ্যসেবা অনুসন্ধান"
            className="flex flex-col gap-2 rounded-2xl border border-border bg-background p-2 shadow-sm sm:flex-row sm:items-center"
          >
            <div className="flex flex-1 items-center gap-2 px-2">
              <Search
                className="size-5 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                name="q"
                aria-label="হাসপাতাল, ক্লিনিক বা পরীক্ষা খুঁজুন"
                placeholder="হাসপাতাল, ক্লিনিক বা পরীক্ষা খুঁজুন"
                className="h-11 border-0 bg-transparent px-0 text-base shadow-none focus-visible:ring-0"
              />
            </div>
            <Button
              type="submit"
              variant="action"
              size="lg"
              className="h-11 w-full rounded-xl sm:h-12 sm:w-36"
            >
              খুঁজুন
            </Button>
          </form>

          <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs font-medium text-action sm:gap-3 sm:text-sm">
            <span className="text-muted-foreground">দ্রুত খুঁজুন:</span>
            <Link
              href="/test-prices?q=CBC"
              className="inline-flex min-h-8 items-center rounded-full border border-border bg-background px-3 py-1 transition-colors hover:border-action/50 hover:bg-accent"
              lang="en"
            >
              CBC
            </Link>
            <Link
              href="/test-prices?q=X-ray"
              className="inline-flex min-h-8 items-center rounded-full border border-border bg-background px-3 py-1 transition-colors hover:border-action/50 hover:bg-accent"
              lang="en"
            >
              X-ray
            </Link>
            <Link
              href="/hospitals"
              className="inline-flex min-h-8 items-center rounded-full border border-border bg-background px-3 py-1 transition-colors hover:border-action/50 hover:bg-accent"
            >
              হাসপাতাল
            </Link>
          </div>
        </div>

        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-border bg-background shadow-sm lg:aspect-[600/440]">
          <Image
            src="/images/home/hero-healthcare.png"
            alt="চিকিৎসাসেবার প্রতীকী ছবি"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 600px"
            className="object-cover"
          />
          <span className="absolute right-3 bottom-3 rounded-md bg-background/90 px-2.5 py-1 text-xs font-medium text-muted-foreground backdrop-blur-xs">
            প্রতীকী ছবি
          </span>
        </div>
      </div>
    </section>
  )
}
