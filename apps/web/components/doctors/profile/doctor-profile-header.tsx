import Image from "next/image"
import Link from "next/link"

import type { DoctorProfileDetail } from "@/types/doctor.type"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { Button } from "@arogdisha/ui/components/ui/button"

interface DoctorProfileHeaderProps {
  readonly doctor: DoctorProfileDetail
}

export function DoctorProfileHeader({ doctor }: DoctorProfileHeaderProps) {
  return (
    <section
      aria-labelledby="doctor-profile-heading"
      className="bg-muted py-9"
    >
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
          <p className="text-base text-muted-foreground sm:text-xl">
            যোগ্যতা, কর্মস্থল, চেম্বার ও প্রকাশিত সময়সূচি।
          </p>
        </div>

        <div className="grid items-center gap-6 lg:grid-cols-12">
          <div className="relative h-[260px] w-full overflow-hidden rounded-xl border border-border bg-accent sm:w-[250px] lg:col-span-3">
            <Image
              src={doctor.imageSrc}
              alt={doctor.imageAlt}
              fill
              priority
              sizes="(max-width: 640px) 100vw, 250px"
              className="object-cover object-top"
            />
          </div>

          <div className="space-y-2.5 lg:col-span-6">
            <h2 className="text-2xl font-bold text-primary sm:text-3xl lg:text-4xl">
              {doctor.name}
            </h2>
            <Badge
              variant="secondary"
              className="rounded-md bg-accent px-3 py-1 text-sm font-medium text-primary"
            >
              {doctor.specialty}
            </Badge>
            <p className="text-base text-muted-foreground sm:text-xl">
              {doctor.degrees}
            </p>
            <p className="text-base text-foreground sm:text-lg">
              {doctor.workplace}
            </p>
            <div className="pt-1">
              <Button
                variant="action"
                size="lg"
                render={<Link href="#chambers" />}
              >
                চেম্বারের তথ্য দেখুন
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
            <p className="text-base font-medium text-primary sm:text-lg">
              {doctor.chamberStatusNote}
            </p>
          </aside>
        </div>
      </div>
    </section>
  )
}

