import Image from "next/image"

import type { HospitalVisitorStep } from "@arogdisha/contracts"
import { publicMediaUrl } from "@/lib/api-configuration"
import { toBengaliNumber } from "@arogdisha/utils"

type GuideStepsSectionProps = {
  readonly hospitalName: string
  readonly steps: HospitalVisitorStep[]
}

/** Steps published for this hospital, with real photos where they exist. */
export function GuideStepsSection({
  hospitalName,
  steps,
}: GuideStepsSectionProps) {
  if (!steps.length) return null
  return (
    <section
      aria-labelledby="guide-steps-heading"
      className="bg-muted py-10 md:py-12"
    >
      <div className="container space-y-6">
        <div className="space-y-1.5">
          <h2
            id="guide-steps-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            এই হাসপাতালে কোথায় কী
          </h2>
          <p className="text-base text-muted-foreground sm:text-lg">
            {hospitalName}
          </p>
        </div>
        <ol className="grid gap-4 md:grid-cols-2">
          {steps.map((step) => {
            const photo = publicMediaUrl(step.imageUrl)
            return (
              <li
                key={step.id}
                className="overflow-hidden rounded-xl border border-border bg-background"
              >
                {photo ? (
                  <div className="relative aspect-[16/9] w-full bg-muted">
                    <Image
                      src={photo}
                      alt={step.imageAlt ?? step.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 560px"
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                ) : null}
                <div className="flex gap-4 p-5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
                    {toBengaliNumber(step.stepNumber)}
                  </span>
                  <div className="space-y-1">
                    <h3 className="text-lg font-semibold text-primary sm:text-xl">
                      {step.title}
                    </h3>
                    <p className="text-base text-foreground">
                      {step.description}
                    </p>
                  </div>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
