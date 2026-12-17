import type { HospitalGuideData } from "@/types/hospital-guide.type"
import { Badge } from "@arogdisha/ui/components/ui/badge"

interface GuideStepsSectionProps {
  readonly guide: HospitalGuideData
}

export function GuideStepsSection({ guide }: GuideStepsSectionProps) {
  return (
    <section aria-labelledby="guide-steps-heading" className="bg-muted py-10">
      <div className="container space-y-5">
        <div className="space-y-1">
          <h2
            id="guide-steps-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            {guide.stepsHeading}
          </h2>
          <p className="text-base text-muted-foreground sm:text-lg">
            {guide.stepsSubtitle}
          </p>
        </div>

        <ol className="space-y-4">
          {guide.steps.map((step) => (
            <li
              key={step.stepNumber}
              className="flex flex-col gap-3 rounded-xl border border-border bg-background p-5 sm:flex-row sm:items-start sm:gap-6"
            >
              <Badge
                variant="secondary"
                className="w-15 shrink-0 justify-center rounded-md bg-accent py-1.5 text-sm font-medium text-primary"
              >
                {step.stepNumber}
              </Badge>
              <div className="space-y-1">
                <h3 className="text-xl font-semibold text-primary sm:text-2xl">
                  {step.title}
                </h3>
                <p className="text-base text-muted-foreground sm:text-lg">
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

