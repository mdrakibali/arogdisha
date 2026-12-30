import Image from "next/image"
import Link from "next/link"

import { toBengaliNumber } from "@arogdisha/utils"

import { LinkButton } from "@/components/shared/link-button"
import { CARD_TEMPLATES } from "@/constants/donor-card.constant"
import type { CardTemplateId } from "@/types/donor-card.type"

/** Made with the card page itself, from our own drawings, with no real donor. */
const SAMPLES = [
  "hero",
  "arch",
  "bloom",
  "glow",
  "fresh",
  "cover",
  "pulse",
  "heart",
] as const satisfies readonly CardTemplateId[]

const nameOf = (design: CardTemplateId) =>
  CARD_TEMPLATES.find(({ id }) => id === design)?.name

export function DonorCardSection() {
  return (
    <section
      aria-labelledby="donor-card-heading"
      className="overflow-hidden bg-background py-8 sm:py-12"
    >
      <div className="container grid items-center gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <div className="space-y-3 sm:space-y-4">
          <h2
            id="donor-card-heading"
            className="text-2xl leading-snug font-bold text-primary sm:text-3xl lg:text-4xl"
          >
            “আমি রক্তদাতা” কার্ড বানান
          </h2>
          <p className="max-w-lg text-base text-foreground sm:text-lg">
            ডিজাইন আর রং বেছে নিন, নিজের নাম, ছবি আর রক্তের গ্রুপ দিন। তারপর
            ডাউনলোড করে Facebook বা WhatsApp-এ দিন।
          </p>
          <LinkButton href="/blood-donation/card" variant="action" size="lg">
            {toBengaliNumber(CARD_TEMPLATES.length)}টি ডিজাইন দেখুন
          </LinkButton>
        </div>
        <ul className="-mx-4 flex snap-x scroll-px-6 gap-4 overflow-x-auto px-6 py-4 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-4 sm:gap-4 sm:overflow-visible sm:px-2 [&::-webkit-scrollbar]:hidden">
          {SAMPLES.map((design) => (
            <li key={design} className="w-40 shrink-0 snap-start sm:w-auto">
              <Link
                href={`/blood-donation/card?design=${design}`}
                aria-label={`${nameOf(design)} ডিজাইনে কার্ড বানান`}
                className="block overflow-hidden rounded-xl border border-border shadow-md transition-transform outline-none hover:-translate-y-1 focus-visible:ring-3 focus-visible:ring-ring motion-reduce:transition-none"
              >
                <Image
                  src={`/images/donor-card/${design}.webp`}
                  alt=""
                  width={480}
                  height={600}
                  className="h-auto w-full"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
