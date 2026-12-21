import type { ClinicDetailWithServices } from "@arogdisha/contracts"
import { EntityReviews } from "@/components/shared/entity-reviews"
import type { RouteQuery } from "@/lib/route-query"

export function ClinicReviewsSection({
  clinic,
  pathname,
  query,
}: {
  clinic: ClinicDetailWithServices
  pathname: string
  query: RouteQuery
}) {
  return (
    <EntityReviews
      type="clinic_diagnostic"
      id={clinic.id}
      pathname={pathname}
      query={query}
    />
  )
}
