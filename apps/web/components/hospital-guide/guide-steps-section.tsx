import type { HospitalVisitorStep } from "@arogdisha/contracts"
import { HOSPITAL_GUIDE_CONTENT } from "@/constants/hospital-guide.constant"
import { toBengaliNumber } from "@arogdisha/utils"
import { Badge } from "@arogdisha/ui/components/ui/badge"

interface GuideStepsSectionProps {
  steps: HospitalVisitorStep[]
}

export function GuideStepsSection({ steps }: GuideStepsSectionProps) {
  return (
    <section aria-labelledby="guide-steps-heading" className="bg-muted py-10">
      <div className="container space-y-5">
        <div className="space-y-1">
          <h2
            id="guide-steps-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            {HOSPITAL_GUIDE_CONTENT.stepsHeading}
          </h2>
          <p className="text-base text-muted-foreground">
            {HOSPITAL_GUIDE_CONTENT.stepsSubtitle}
          </p>
        </div>

        <ol className="space-y-4">
          {steps.map((step) => (
            <li
              key={step.id}
              className="flex flex-col gap-3 rounded-xl border border-border bg-background p-5 sm:flex-row sm:items-start sm:gap-6"
            >
              <Badge
                variant="secondary"
                className="w-15 shrink-0 justify-center rounded-md bg-accent py-1.5 text-sm font-medium text-primary"
              >
                {toBengaliNumber(step.stepNumber)}
              </Badge>
              <div className="space-y-1">
                <h3 className="text-xl font-semibold text-primary sm:text-2xl">
                  {step.title}
                </h3>
                <p className="text-sm text-muted-foreground sm:text-base">
                  {step.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
