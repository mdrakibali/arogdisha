import Image from "next/image"
import { Check } from "lucide-react"

import type { HospitalGuideData } from "@/types/hospital-guide.type"

interface GuidePreparationSectionProps {
  readonly guide: HospitalGuideData
}

export function GuidePreparationSection({
  guide,
}: GuidePreparationSectionProps) {
  return (
    <section
      aria-labelledby="guide-preparation-heading"
      className="bg-background py-10"
    >
      <div className="container grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="space-y-3.5 lg:col-span-6">
          <div className="space-y-1">
            <h2
              id="guide-preparation-heading"
              className="text-2xl font-bold text-primary sm:text-3xl"
            >
              {guide.preparationHeading}
            </h2>
            <p className="text-base text-muted-foreground sm:text-lg">
              {guide.preparationSubtitle}
            </p>
          </div>

          <ul className="space-y-3 pt-1">
            {guide.preparationChecklist.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 text-base text-foreground sm:text-xl"
              >
                <Check
                  className="mt-1 size-5 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative aspect-[560/340] w-full overflow-hidden rounded-2xl border border-border bg-muted lg:col-span-6">
          <Image
            src={guide.imageSrc}
            alt={guide.imageAlt}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 560px"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  )
}

