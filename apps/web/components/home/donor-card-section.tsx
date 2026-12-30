import Image from "next/image"
import Link from "next/link"
import { cn } from "cn"

import { LinkButton } from "@/components/shared/link-button"
import type { CardTemplateId } from "@/types/donor-card.type"

/** Made with the card page itself, from our own drawings, with no real donor. */
const SAMPLES = [
  { design: "drop", name: "রক্তের ফোঁটা", tilt: "-rotate-3" },
  { design: "heart", name: "হৃদয়", tilt: "rotate-2" },
  { design: "bag", name: "রক্তের ব্যাগ", tilt: "-rotate-2" },
  { design: "stamp", name: "ডাকটিকিট", tilt: "rotate-3" },
] as const satisfies readonly {
  design: CardTemplateId
  name: string
  tilt: string
}[]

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
            কার্ড বানান
          </LinkButton>
        </div>
        <ul className="-mx-4 flex snap-x scroll-px-6 gap-4 overflow-x-auto px-6 py-4 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-4 sm:gap-3 sm:overflow-visible sm:px-2 [&::-webkit-scrollbar]:hidden">
          {SAMPLES.map(({ design, name, tilt }) => (
            <li key={design} className="w-36 shrink-0 snap-start sm:w-auto">
              <Link
                href={`/blood-donation/card?design=${design}`}
                aria-label={`${name} ডিজাইনে কার্ড বানান`}
                className={cn(
                  "block overflow-hidden rounded-xl border border-border shadow-md transition-transform outline-none hover:rotate-0 focus-visible:rotate-0 focus-visible:ring-3 focus-visible:ring-ring motion-reduce:transition-none",
                  tilt,
                )}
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
