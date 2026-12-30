import Image from "next/image"
import Link from "next/link"
import { cn } from "cn"

import { toBengaliNumber } from "@arogdisha/utils"

import { LinkButton } from "@/components/shared/link-button"
import { CARD_TEMPLATES } from "@/constants/donor-card.constant"
import type { CardTemplateId } from "@/types/donor-card.type"

/**
 * The cards as a hand of playing cards, the middle one in front. The pictures
 * come from the card page; the faces are computer drawn, not real donors.
 */
const HAND: readonly { id: CardTemplateId; place: string }[] = [
  {
    id: "droplet",
    place:
      "hidden w-36 -rotate-12 translate-y-10 -mr-16 sm:block lg:w-28 xl:w-36",
  },
  {
    id: "news",
    place: "w-32 -rotate-6 translate-y-4 -mr-12 z-10 sm:w-44 lg:w-40 xl:w-48",
  },
  { id: "stage", place: "w-44 z-20 sm:w-56 xl:w-64" },
  {
    id: "cinema",
    place: "w-32 rotate-6 translate-y-4 -ml-12 z-10 sm:w-44 lg:w-40 xl:w-48",
  },
  {
    id: "kantha",
    place:
      "hidden w-36 rotate-12 translate-y-10 -ml-16 sm:block lg:w-28 xl:w-36",
  },
]

const nameOf = (design: CardTemplateId) =>
  CARD_TEMPLATES.find(({ id }) => id === design)?.name

/** Layered waves; the last one is the ground of the next section. */
function Waves() {
  return (
    <svg
      viewBox="0 0 1440 360"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="absolute inset-x-0 bottom-0 h-48 w-full sm:h-72"
    >
      <path
        className="fill-action/35"
        d="M0 150C200 60 420 60 660 140S1160 250 1440 90V360H0Z"
      />
      <path
        className="fill-action/60"
        d="M0 230C260 130 480 170 740 230S1220 300 1440 180V360H0Z"
      />
      <path
        className="fill-muted"
        d="M0 318C240 268 520 292 780 318S1240 346 1440 296V360H0Z"
      />
    </svg>
  )
}

export function DonorCardSection() {
  return (
    <section
      aria-labelledby="donor-card-heading"
      className="relative isolate overflow-hidden bg-primary"
    >
      <Waves />
      <div className="relative container grid items-center gap-x-6 gap-y-8 pt-10 pb-16 sm:pt-14 sm:pb-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] lg:pt-16">
        <div data-tour="donor-card" className="space-y-4">
          <h2
            id="donor-card-heading"
            className="text-3xl leading-snug font-bold text-primary-foreground lg:text-4xl"
          >
            “আমি রক্তদাতা”
            <br />
            কার্ড বানান
          </h2>
          <p className="max-w-sm text-base text-primary-foreground/90 sm:text-lg">
            নিজের নাম, ছবি আর রক্তের গ্রুপ দিন, ডিজাইন বেছে নিন। তারপর Facebook বা
            WhatsApp-এ দিন।
          </p>
          <LinkButton
            href="/blood-donation/card"
            variant="outline"
            size="lg"
            className="border-transparent text-base text-primary"
          >
            কার্ড বানান
          </LinkButton>
          <p className="text-base text-primary-foreground/80">
            {toBengaliNumber(CARD_TEMPLATES.length)}টি ডিজাইন, একদম ফ্রি
          </p>
        </div>
        <ul className="flex items-center justify-center pb-6">
          {HAND.map(({ id, place }) => (
            <li key={id} className={cn("relative shrink-0", place)}>
              <Link
                href={`/blood-donation/card?design=${id}`}
                aria-label={`${nameOf(id)} ডিজাইনে কার্ড বানান`}
                className="block overflow-hidden rounded-xl shadow-2xl ring-1 ring-foreground/10 transition-transform duration-300 outline-none hover:-translate-y-3 focus-visible:ring-3 focus-visible:ring-ring motion-reduce:transition-none"
              >
                <Image
                  src={`/images/donor-card/${id}.webp`}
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
