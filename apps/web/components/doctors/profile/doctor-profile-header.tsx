import Link from "next/link"
import { MapPin, Star } from "lucide-react"
import { toBengaliNumber } from "@arogdisha/utils"

import type { DoctorDetail } from "@arogdisha/contracts"
import { EntityActions } from "@/components/shared/entity-actions"
import { VerifiedMark } from "@/components/shared/verified-mark"
import { DoctorAvatar } from "@/components/doctors/doctor-avatar"
import { unavailable } from "@/lib/public-display"
import { PageBreadcrumb } from "@arogdisha/ui/components/common/page-breadcrumb"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { Button } from "@arogdisha/ui/components/ui/button"

interface DoctorProfileHeaderProps {
  doctor: DoctorDetail
}

export function DoctorProfileHeader({ doctor }: DoctorProfileHeaderProps) {
  const specialtiesText =
    doctor.specialties.map((item) => item.name).join(", ") || unavailable
  const reviewCount = doctor.approvedReviews.length
  const reviewAverage = reviewCount
    ? doctor.approvedReviews.reduce((sum, rev) => sum + rev.rating, 0) /
      reviewCount
    : null

  return (
    <section
      aria-labelledby="doctor-profile-heading"
      className="bg-muted py-5 sm:py-9"
    >
      <div className="container space-y-4 sm:space-y-6">
        <PageBreadcrumb
          LinkComponent={Link}
          items={[
            { label: "হোম", href: "/" },
            { label: "ডাক্তার", href: "/doctors" },
            { label: "প্রোফাইল" },
          ]}
          backHref="/doctors"
          backLabel="সব ডাক্তার"
        />

        <div className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-6">
          <div className="grid items-start gap-5 lg:grid-cols-12 lg:items-center">
            <div className="flex items-start gap-4 lg:col-span-9 lg:gap-6">
              <DoctorAvatar
                name={doctor.fullName}
                imageUrl={doctor.imageUrl}
                imageAlt={doctor.imageAlt}
                className="size-20 rounded-2xl text-2xl ring-2 ring-accent sm:size-32 sm:text-4xl lg:h-44 lg:w-40 lg:text-5xl"
              />

              <div className="min-w-0 flex-1 space-y-1.5 sm:space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant="secondary"
                    className="rounded-full bg-accent px-3 py-0.5 text-xs font-semibold text-primary sm:text-sm"
                  >
                    {specialtiesText}
                  </Badge>
                  <VerifiedMark status={doctor.verificationStatus} />
                  {reviewAverage !== null ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-status-pending-bg px-2.5 py-0.5 text-xs font-semibold text-foreground sm:text-sm">
                      <Star
                        className="size-3.5 fill-amber-500 text-amber-500"
                        aria-hidden="true"
                      />
                      {toBengaliNumber(reviewAverage.toFixed(1))} (
                      {toBengaliNumber(reviewCount)}টি রিভিউ)
                    </span>
                  ) : null}
                </div>

                <h1
                  id="doctor-profile-heading"
                  className="text-2xl font-bold leading-snug text-primary sm:text-3xl lg:text-4xl"
                >
                  {doctor.fullName}
                </h1>

                <p className="text-sm text-foreground sm:text-base">
                  {doctor.degrees}
                </p>

                <p className="flex items-start gap-1.5 text-xs text-muted-foreground sm:text-sm">
                  <MapPin
                    className="mt-0.5 size-3.5 shrink-0 text-action"
                    aria-hidden="true"
                  />
                  <span>{doctor.workplace ?? unavailable}</span>
                </p>
              </div>
            </div>

            <aside className="space-y-1.5 rounded-xl border border-border bg-muted/50 p-4 lg:col-span-3">
              <h2 className="text-sm font-semibold text-muted-foreground">
                চেম্বার
              </h2>
              <p className="text-base font-bold text-primary">
                {doctor.chambers.length
                  ? `${toBengaliNumber(doctor.chambers.length)}টি প্রকাশিত চেম্বার`
                  : unavailable}
              </p>
            </aside>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">
          <Button
            variant="action"
            size="lg"
            className="min-h-11 w-full rounded-lg sm:w-auto"
            render={<Link href="#chambers" />}
          >
            চেম্বারের তথ্য দেখুন
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="min-h-11 w-full rounded-lg bg-background text-primary sm:w-auto"
            render={
              <Link
                href={`/corrections?type=doctor&slug=${encodeURIComponent(doctor.slug)}&name=${encodeURIComponent(doctor.fullName)}`}
              />
            }
          >
            তথ্য সংশোধন প্রস্তাব
          </Button>
          <EntityActions
            item={{ entityType: "doctor", entityId: doctor.id }}
            title={doctor.fullName}
            path={`/doctors/${doctor.slug}`}
          />
        </div>
      </div>
    </section>
  )
}
