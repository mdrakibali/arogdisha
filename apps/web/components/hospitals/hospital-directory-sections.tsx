import type {
  DoctorSummary,
  FacilityServiceItem,
  HospitalDepartmentItem,
  PaginationMeta,
} from "@arogdisha/contracts"

import { DoctorDirectoryCard } from "@/components/doctors/doctor-directory-card"
import { DepartmentFinder } from "@/components/hospitals/department-finder"
import { DirectoryPagination } from "@/components/shared/directory-pagination"
import { EmptyState } from "@/components/shared/empty-state"
import type { RouteQuery } from "@/lib/route-query"
import { LinkButton } from "@arogdisha/ui/components/ui/button"

export function HospitalDirectorySections({
  departments,
  services,
  doctors,
  pathname,
  query,
}: {
  departments: HospitalDepartmentItem[]
  services: FacilityServiceItem[]
  doctors: { data: DoctorSummary[]; meta: PaginationMeta }
  pathname: string
  query: RouteQuery
}) {
  return (
    <>
      <section
        id="departments"
        aria-labelledby="hospital-departments-heading"
        className="scroll-mt-24 bg-muted py-9 md:py-12"
      >
        <div className="container space-y-5">
          <h2
            id="hospital-departments-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            বিভাগ ও সেবা
          </h2>
          {departments.length ? (
            <DepartmentFinder departments={departments} />
          ) : null}
          {services.length ? (
            <div className="space-y-2.5">
              <h3 className="text-lg font-semibold text-primary">
                অন্যান্য সেবা
              </h3>
              <ul className="flex flex-wrap gap-2">
                {services.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-full border border-border bg-background px-4 py-1.5 text-base text-foreground"
                  >
                    {item.label}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {!departments.length && !services.length ? (
            <EmptyState
              title="বিভাগের তথ্য এখনো যোগ হয়নি"
              description="কোন বিভাগ কোথায় বসে জানা থাকলে আমাদের জানান।"
            />
          ) : null}
        </div>
      </section>
      <section
        id="hospital-doctors"
        aria-labelledby="hospital-doctors-heading"
        className="scroll-mt-24 py-9 md:py-12"
      >
        <div className="container space-y-5">
          <h2
            id="hospital-doctors-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            ডাক্তার
          </h2>
          {doctors.data.length ? (
            <div className="space-y-3">
              {doctors.data.map((doctor) => (
                <DoctorDirectoryCard key={doctor.id} doctor={doctor} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="এই হাসপাতালের ডাক্তারের তালিকা এখনো যোগ হয়নি"
              description="জেলার সব ডাক্তারের তালিকা দেখুন, অথবা আপনার জানা তথ্য যোগ করুন।"
            >
              <div className="flex flex-wrap justify-center gap-2">
                <LinkButton href="/doctors" variant="action" size="lg">
                  সব ডাক্তার দেখুন
                </LinkButton>
                <LinkButton
                  href="/contribute/doctor"
                  variant="outline"
                  size="lg"
                >
                  ডাক্তারের তথ্য দিন
                </LinkButton>
              </div>
            </EmptyState>
          )}
          <DirectoryPagination
            pathname={pathname}
            meta={doctors.meta}
            query={query}
          />
        </div>
      </section>
    </>
  )
}
