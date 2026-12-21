import type {
  HospitalDetail,
  HospitalDepartmentItem,
} from "@arogdisha/contracts"
import { toBengaliNumber } from "@arogdisha/utils"
import { LinkButton } from "@arogdisha/ui/components/ui/button"

interface HospitalVisitorGuideSectionProps {
  hospital: HospitalDetail
  departments: HospitalDepartmentItem[]
}

export function HospitalVisitorGuideSection({
  hospital,
  departments,
}: HospitalVisitorGuideSectionProps) {
  return (
    <section
      id="visitor-guide"
      aria-labelledby="hospital-visitor-guide-heading"
      className="scroll-mt-24 bg-muted py-12"
    >
      <div className="container space-y-6">
        <div className="space-y-1.5">
          <h2
            id="hospital-visitor-guide-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            হাসপাতালে যাওয়ার প্রস্তুতি
          </h2>
          <p className="text-base text-muted-foreground">
            রোগী ও স্বজনদের জন্য সহজ নির্দেশনা।
          </p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-12">
          <ol className="space-y-3 lg:col-span-7">
            {hospital.visitorSteps.map((step) => (
              <li
                key={toBengaliNumber(step.stepNumber)}
                className="flex items-center gap-4 rounded-xl border border-border bg-background p-4"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-accent text-lg font-bold text-primary">
                  {toBengaliNumber(step.stepNumber)}
                </span>
                <div className="space-y-0.5">
                  <h3 className="text-lg font-semibold text-primary sm:text-xl">
                    {step.title}
                  </h3>
                  <p className="text-sm text-muted-foreground sm:text-base">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <aside
            aria-labelledby="building-info-heading"
            className="space-y-3.5 rounded-xl border border-border bg-background p-5 lg:col-span-5"
          >
            <h3
              id="building-info-heading"
              className="text-2xl font-bold text-primary"
            >
              ভবন ও ফ্লোরের তথ্য
            </h3>

            <dl className="divide-y divide-border border-t border-border">
              {departments
                .filter((department) => department.floorOrBuilding)
                .map((field) => (
                  <div key={field.id} className="space-y-1 py-3">
                    <dt className="text-sm font-medium text-muted-foreground">
                      {field.name}
                    </dt>
                    <dd className="text-lg font-semibold text-primary">
                      {field.floorOrBuilding}
                    </dd>
                  </div>
                ))}
            </dl>

            <LinkButton
              href={"/hospital-guide"}
              variant="outline"
              size="lg"
              className="w-full"
            >
              সম্পূর্ণ গাইড দেখুন
            </LinkButton>
          </aside>
        </div>
      </div>
    </section>
  )
}
