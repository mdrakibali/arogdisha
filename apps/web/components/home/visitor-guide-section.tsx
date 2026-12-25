import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { HOME_VISITOR_GUIDE_LINKS } from "@/constants/home.constant"
import { LinkButton } from "@arogdisha/ui/components/ui/button"

export function VisitorGuideSection() {
  return (
    <section
      aria-labelledby="visitor-guide-heading"
      className="bg-background py-12 md:py-[60px]"
    >
      <div className="container grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
        <div className="relative aspect-[560/330] w-full overflow-hidden rounded-2xl border border-border bg-muted">
          <Image
            src="/images/home/visitor-guide.png"
            alt="হাসপাতাল বহির্বিভাগের প্রতীকী ছবি"
            fill
            sizes="(max-width: 1024px) 100vw, 560px"
            className="object-cover"
          />
          <span className="absolute right-3 bottom-3 rounded-md bg-background/90 px-2.5 py-1 text-xs font-medium text-muted-foreground backdrop-blur-xs">
            প্রতীকী ছবি
          </span>
        </div>

        <div className="min-w-0 space-y-4">
          <p className="text-base font-semibold text-action">
            হাসপাতালে যাওয়ার আগে
          </p>
          <h2
            id="visitor-guide-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            প্রথমবার হাসপাতালে যাচ্ছেন?
          </h2>
          <p className="text-base text-muted-foreground sm:text-lg">
            টিকিট, প্রয়োজনীয় কাগজপত্র ও সেবা নেওয়ার প্রক্রিয়া আগে থেকেই জেনে নিন।
          </p>

          <ul className="divide-y divide-border border-y border-border">
            {HOME_VISITOR_GUIDE_LINKS.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className="flex items-center justify-between py-3 text-base font-medium text-foreground transition-colors hover:text-action sm:text-lg"
                >
                  <span>{item.label}</span>
                  <ArrowRight
                    className="size-5 shrink-0 text-action"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>

          <div className="pt-2">
            <LinkButton href="/hospital-guide" variant="outline" size="lg">
              হাসপাতাল গাইড দেখুন
            </LinkButton>
          </div>
        </div>
      </div>
    </section>
  )
}
