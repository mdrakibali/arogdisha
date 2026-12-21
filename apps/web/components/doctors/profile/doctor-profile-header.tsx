import { publicMediaUrl } from "@/lib/api-client"
import Image from "next/image"
import Link from "next/link"

import type { DoctorDetail } from "@arogdisha/contracts"
import { unavailable } from "@/lib/public-display"
import { Avatar, AvatarFallback } from "@arogdisha/ui/components/ui/avatar"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { Button } from "@arogdisha/ui/components/ui/button"

interface DoctorProfileHeaderProps {
  doctor: DoctorDetail
}

export function DoctorProfileHeader({ doctor }: DoctorProfileHeaderProps) {
  const image = publicMediaUrl(doctor.imageUrl)
  return (
    <section aria-labelledby="doctor-profile-heading" className="bg-muted py-9">
      <div className="container space-y-5">
        <div className="space-y-2.5">
          <nav
            aria-label="ব্রেডক্রাম্ব"
            className="flex flex-wrap items-center gap-2 text-sm font-medium text-muted-foreground sm:text-base"
          >
            <Link href="/" className="transition-colors hover:text-primary">
              হোম
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href="/doctors"
              className="transition-colors hover:text-primary"
            >
              ডাক্তার
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground">প্রোফাইল</span>
          </nav>

          <h1
            id="doctor-profile-heading"
            className="text-3xl font-bold leading-tight text-primary sm:text-4xl lg:text-[2.875rem] lg:leading-[1.4]"
          >
            ডাক্তারের প্রোফাইল
          </h1>
          <p className="text-base text-muted-foreground sm:text-lg">
            যোগ্যতা, কর্মস্থল, চেম্বার ও প্রকাশিত সময়সূচি।
          </p>
        </div>

        <div className="grid items-center gap-6 lg:grid-cols-12">
          <div className="relative flex h-[260px] w-full items-center justify-center overflow-hidden rounded-xl border border-border bg-accent sm:w-[250px] lg:col-span-3">
            {image ? (
              <Image
                src={image}
                alt={doctor.imageAlt ?? doctor.fullName}
                fill
                sizes="(max-width: 640px) 100vw, 250px"
                className="object-cover"
                unoptimized
              />
            ) : (
              <Avatar
                aria-label={`ডা. ${doctor.fullName} এর প্রতীকী পরিচিতি`}
                className="size-24"
              >
                <AvatarFallback>
                  {doctor.fullName.split(/\s+/).slice(0, 2).join(" ")}
                </AvatarFallback>
              </Avatar>
            )}
          </div>

          <div className="space-y-2.5 lg:col-span-6">
            <h2 className="text-2xl font-bold text-primary sm:text-3xl lg:text-4xl">
              {doctor.fullName}
            </h2>
            <Badge
              variant="secondary"
              className="rounded-md bg-accent px-3 py-1 text-sm font-medium text-primary"
            >
              {doctor.specialties.map((item) => item.name).join(", ") ||
                unavailable}
            </Badge>
            <p className="text-base text-muted-foreground sm:text-lg">
              {doctor.degrees}
            </p>
            <p className="text-base text-foreground">
              {doctor.workplace ?? unavailable}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Button
                variant="action"
                size="lg"
                render={<Link href="#chambers" />}
              >
                চেম্বারের তথ্য দেখুন
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="bg-background text-primary"
                render={
                  <Link
                    href={`/corrections?type=doctor&slug=${encodeURIComponent(doctor.slug)}&name=${encodeURIComponent(doctor.fullName)}`}
                  />
                }
              >
                তথ্য সম্পাদনা / সংশোধন প্রস্তাব
              </Button>
            </div>
          </div>

          <aside className="space-y-2.5 rounded-xl border border-border bg-background p-5 lg:col-span-3">
            <h3 className="text-xl font-semibold text-primary sm:text-2xl">
              চেম্বার
            </h3>
            <p className="text-base leading-relaxed text-muted-foreground">
              যোগাযোগ ও সময়সূচি সরাসরি নিশ্চিত করুন।
            </p>
            <p className="text-base font-medium text-primary">
              {doctor.chambers.length ? "প্রকাশিত চেম্বার" : unavailable}
            </p>
          </aside>
        </div>
      </div>
    </section>
  )
}
