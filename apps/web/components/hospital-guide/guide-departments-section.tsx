import type { HospitalDepartmentItem } from "@arogdisha/contracts"

import { DepartmentFinder } from "@/components/hospitals/department-finder"

export function GuideDepartmentsSection({
  departments,
}: {
  departments: HospitalDepartmentItem[]
}) {
  if (!departments.length) return null
  return (
    <section
      id="departments"
      aria-labelledby="guide-departments-heading"
      className="scroll-mt-24 bg-accent py-10 md:py-12"
    >
      <div className="container space-y-5">
        <div className="space-y-1.5">
          <h2
            id="guide-departments-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            কোন বিভাগ কোথায়?
          </h2>
          <p className="text-base text-foreground sm:text-lg">
            টিকিটে লেখা বিভাগের নাম মিলিয়ে তলা ও সময় দেখে নিন।
          </p>
        </div>
        <DepartmentFinder departments={departments} />
      </div>
    </section>
  )
}
