import Image from "next/image"
import Link from "next/link"
import { MapPin, ShieldCheck } from "lucide-react"

import type { DoctorDetail } from "@arogdisha/contracts"
import { publicMediaUrl } from "@/lib/api-client"
import { unavailable, verificationLabel } from "@/lib/public-display"
import { PageBreadcrumb } from "@arogdisha/ui/components/common/page-breadcrumb"
import { Avatar, AvatarFallback } from "@arogdisha/ui/components/ui/avatar"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { Button } from "@arogdisha/ui/components/ui/button"

interface DoctorProfileHeaderProps {
  doctor: DoctorDetail
}

export function DoctorProfileHeader({ doctor }: DoctorProfileHeaderProps) {
  const image = publicMediaUrl(doctor.imageUrl)
  const initials = doctor.fullName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
  const specialtiesText =
    doctor.specialties.map((item) => item.name).join(", ") || unavailable

  return (
    <section
      aria-labelledby="doctor-profile-heading"
      className="bg-muted py-5 sm:py-9"
    >
      <div className="container space-y-4 sm:space-y-6">
        <PageBreadcrumb
          items={[
            { label: "হোম", href: "/" },
            { label: "ডাক্তার", href: "/doctors" },
            { label: "প্রোফাইল" },
          ]}
          backHref="/doctors"
          backLabel="সব ডাক্তার"
        />

        <div className="grid items-start gap-5 lg:grid-cols-12 lg:items-center">
          <div className="flex items-start gap-4 lg:col-span-9 lg:gap-6">
            {image ? (
              <div className="relative size-20 shrink-0 overflow-hidden rounded-xl border border-border bg-accent sm:size-32 lg:h-48 lg:w-44">
                <Image
                  src={image}
                  alt={doctor.imageAlt ?? doctor.fullName}
                  fill
                  sizes="(max-width: 640px) 80px, 176px"
                  className="object-cover object-top"
                  unoptimized
                />
              </div>
            ) : (
              <Avatar
                aria-label={`${doctor.fullName} এর প্রতীকী পরিচিতি`}
                className="size-16 shrink-0 border border-border bg-background sm:size-24 lg:size-28"
              >
                <AvatarFallback className="bg-accent text-xl font-bold text-primary sm:text-2xl lg:text-3xl">
                  {initials}
                </AvatarFallback>
              </Avatar>
            )}

            <div className="min-w-0 flex-1 space-y-1.5 sm:space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="secondary"
                  className="rounded-md bg-accent px-2.5 py-0.5 text-xs font-medium text-primary sm:text-sm"
                >
                  {specialtiesText}
                </Badge>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground sm:text-sm">
                  <ShieldCheck
                    className="size-3.5 text-action"
                    aria-hidden="true"
                  />
                  {verificationLabel(doctor.verificationStatus)}
                </span>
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

          <aside className="space-y-2 rounded-lg border border-border bg-background p-4 lg:col-span-3">
            <h2 className="text-base font-semibold text-primary">চেম্বার</h2>
            <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
              যোগাযোগ ও সময়সূচি সরাসরি নিশ্চিত করুন।
            </p>
            <p className="text-sm font-semibold text-primary">
              {doctor.chambers.length
                ? `${doctor.chambers.length}টি প্রকাশিত চেম্বার`
                : unavailable}
            </p>
          </aside>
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
        </div>
      </div>
    </section>
  )
}
