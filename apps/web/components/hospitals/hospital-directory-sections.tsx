import Link from "next/link"
import type {
  DoctorSummary,
  FacilityServiceItem,
  HospitalDepartmentItem,
  PaginationMeta,
} from "@arogdisha/contracts"

import { DirectoryPagination } from "@/components/shared/directory-pagination"
import { unavailable } from "@/lib/public-display"
import type { RouteQuery } from "@/lib/route-query"

export function HospitalDirectorySections({
  departments,
  services,
  doctors,
  query,
}: {
  departments: HospitalDepartmentItem[]
  services: FacilityServiceItem[]
  doctors: { data: DoctorSummary[]; meta: PaginationMeta }
  query: RouteQuery
}) {
  return (
    <>
      <section id="departments" className="scroll-mt-24 bg-muted py-9">
        <div className="container space-y-4">
          <h2 className="text-2xl font-bold text-primary">বিভাগ ও সেবা</h2>
          <ul className="space-y-2">
            {departments.map((item) => (
              <li key={item.id}>
                {[item.name, item.floorOrBuilding, item.opdHours]
                  .filter(Boolean)
                  .join(" · ")}
              </li>
            ))}
            {services.map((item) => (
              <li key={item.id}>{item.label}</li>
            ))}
          </ul>
          {!departments.length && !services.length ? (
            <p>{unavailable}</p>
          ) : null}
        </div>
      </section>
      <section id="hospital-doctors" className="scroll-mt-24 py-9">
        <div className="container space-y-4">
          <h2 className="text-2xl font-bold text-primary">ডাক্তার</h2>
          {doctors.data.length ? (
            <ul className="space-y-2">
              {doctors.data.map((doctor) => (
                <li key={doctor.id}>
                  <Link
                    className="text-action underline"
                    href={`/doctors/${encodeURIComponent(doctor.slug)}`}
                  >
                    {doctor.fullName}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p>{unavailable}</p>
          )}
          <DirectoryPagination
            pathname="/hospitals"
            meta={doctors.meta}
            query={query}
          />
        </div>
      </section>
    </>
  )
}
