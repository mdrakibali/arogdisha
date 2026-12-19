import type { DoctorDetail } from "@arogdisha/contracts"
import { EntityReviews } from "@/components/shared/entity-reviews"
import type { RouteQuery } from "@/lib/route-query"

export function DoctorReviewsSection({
  doctor,
  pathname,
  query,
}: {
  doctor: DoctorDetail
  pathname: string
  query: RouteQuery
}) {
  return (
    <EntityReviews
      type="doctor"
      id={doctor.id}
      pathname={pathname}
      query={query}
    />
  )
}
