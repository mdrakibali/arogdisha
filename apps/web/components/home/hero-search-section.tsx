import Image from "next/image"
import Link from "next/link"
import { Search } from "lucide-react"

import { Button } from "@arogdisha/ui/components/ui/button"
import { Input } from "@arogdisha/ui/components/ui/input"

export function HeroSearchSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="bg-muted py-12 md:py-[58px]"
    >
      <div className="container grid items-center gap-8 lg:grid-cols-2 lg:gap-10">
        <div className="space-y-4">
          <h1
            id="hero-heading"
            className="text-3xl font-bold leading-tight text-primary sm:text-4xl lg:text-5xl lg:leading-[1.35]"
          >
            স্বাস্থ্যসেবার তথ্য,
            <br />
            এখন আরও সহজে।
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            ডাক্তার, হাসপাতাল, ক্লিনিক, পরীক্ষার খরচ ও ব্লাড ব্যাংকের তথ্য খুঁজুন। যাওয়ার
            আগে জেনে নিন সময়সূচি, ঠিকানা ও মানুষের অভিজ্ঞতা।
          </p>

          <form
            action="/search"
            method="get"
            role="search"
            aria-label="স্বাস্থ্যসেবা অনুসন্ধান"
            className="flex flex-col gap-2 rounded-2xl border border-border bg-background p-2 shadow-xs sm:flex-row sm:items-center"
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
              className="h-12 w-full sm:w-36"
            >
              খুঁজুন
            </Button>
          </form>

          <div className="flex flex-wrap items-center gap-4 pt-1 text-sm font-medium text-action sm:text-base">
            <span className="text-muted-foreground">দ্রুত খুঁজুন:</span>
            <Link
              href="/test-prices?q=CBC"
              className="hover:underline"
              lang="en"
            >
              CBC
            </Link>
            <Link
              href="/test-prices?q=X-ray"
              className="hover:underline"
              lang="en"
            >
              X-ray
            </Link>
            <Link href="/hospitals" className="hover:underline">
              হাসপাতাল
            </Link>
          </div>
        </div>

        <div className="relative aspect-[600/440] w-full overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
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
