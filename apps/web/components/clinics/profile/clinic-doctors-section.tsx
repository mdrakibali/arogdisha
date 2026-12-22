import Link from "next/link"
import type {
  ClinicChamberItem,
  DoctorSummary,
  FacilityServiceItem,
  PaginationMeta,
} from "@arogdisha/contracts"

import { DirectoryPagination } from "@/components/shared/directory-pagination"
import { feeLabel, freshnessLabel, unavailable } from "@/lib/public-display"
import type { RouteQuery } from "@/lib/route-query"

export function ClinicDoctorsSection({
  doctors,
  chambers,
  services,
  pathname,
  query,
}: {
  doctors: { data: DoctorSummary[]; meta: PaginationMeta }
  chambers: ClinicChamberItem[]
  services: FacilityServiceItem[]
  pathname: string
  query: RouteQuery
}) {
  return (
    <section className="container grid gap-6 py-10 lg:grid-cols-3">
      <div className="space-y-2">
        <h2 className="text-xl font-bold text-primary">সেবা</h2>
        {services.length ? (
          <ul>
            {services.map((item) => (
              <li key={item.id}>{item.label}</li>
            ))}
          </ul>
        ) : (
          <p>{unavailable}</p>
        )}
      </div>
      <div className="space-y-2">
        <h2 className="text-xl font-bold text-primary">ডাক্তার</h2>
        {doctors.data.length ? (
          <ul>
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
          pathname={pathname}
          query={query}
          meta={doctors.meta}
          pageKey="doctorPage"
        />
      </div>
      <div className="space-y-2">
        <h2 className="text-xl font-bold text-primary">চেম্বার</h2>
        {chambers.length ? (
          <ul>
            {chambers.map((chamber) => (
              <li key={chamber.chamberId}>
                {[
                  chamber.chamberName,
                  chamber.doctorName,
                  chamber.serialPhone,
                  feeLabel(chamber.visitFeeBdt),
                  chamber.sourceName,
                  freshnessLabel(chamber.lastVerifiedAt, chamber.isStale),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </li>
            ))}
          </ul>
        ) : (
          <p>{unavailable}</p>
        )}
      </div>
    </section>
  )
}
