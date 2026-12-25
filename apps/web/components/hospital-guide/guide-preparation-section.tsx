import { Check } from "lucide-react"

import { Illustration } from "@/components/shared/illustration"
import { PREPARATION_CHECKLIST } from "@/constants/hospital-guide.constant"

export function GuidePreparationSection() {
  return (
    <section
      aria-labelledby="guide-preparation-heading"
      className="py-10 md:py-12"
    >
      <div className="container grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
        <Illustration
          name="step-prepare"
          className="h-auto w-full rounded-2xl"
        />
        <div className="space-y-4">
          <h2
            id="guide-preparation-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            বাড়ি থেকে বের হওয়ার আগে
          </h2>
          <ul className="divide-y divide-border border-y border-border">
            {PREPARATION_CHECKLIST.map((item) => (
              <li
                key={item}
                className="flex items-center gap-3 py-3 text-base text-foreground sm:text-lg"
              >
                <Check
                  className="size-5 shrink-0 text-action"
                  aria-hidden="true"
                />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
