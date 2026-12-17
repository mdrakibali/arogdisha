import Image from "next/image"
import Link from "next/link"
import { MapPin } from "lucide-react"

import type { ClinicDirectoryItem } from "@/types/clinic.type"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { LinkButton } from "@arogdisha/ui/components/ui/button"

interface ClinicProfileHeaderProps {
  readonly clinic: ClinicDirectoryItem
}

export function ClinicProfileHeader({ clinic }: ClinicProfileHeaderProps) {
  return (
    <section className="bg-muted py-8 md:py-10">
      <div className="container flex flex-col gap-5">
        <nav
          aria-label="ব্রেডক্রাম্ব"
          className="flex items-center gap-2 text-sm text-muted-foreground"
        >
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-sm hover:text-primary"
          >
            হোম
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href="/clinics"
            className="inline-flex min-h-11 items-center rounded-sm hover:text-primary"
          >
            ক্লিনিক ও ডায়াগনস্টিক
          </Link>
        </nav>
        <div className="flex flex-col gap-2">
          <Badge variant="secondary" className="w-fit">
            {clinic.isSample ? "নমুনা তথ্য" : "যাচাইাধীন"}
          </Badge>
          <h1 className="text-3xl font-bold leading-tight text-primary sm:text-4xl">
            {clinic.name}
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            প্রতিষ্ঠানের সেবা, পরীক্ষার মূল্য ও যোগাযোগের তথ্য যাচাই করা হলে এখানে
            প্রকাশ করা হবে।
          </p>
        </div>

        <div className="grid items-center gap-5 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div className="relative order-2 aspect-[4/3] overflow-hidden rounded-xl border border-border bg-background md:order-1">
            <Image
              src={clinic.imageSrc}
              alt={clinic.imageAlt}
              fill
              sizes="(max-width: 768px) 100vw, 560px"
              className="object-cover"
              priority
            />
          </div>

          <div className="order-1 flex flex-col items-start gap-4 md:order-2">
            <p className="flex items-center gap-2 text-base text-muted-foreground">
              <MapPin
                className="size-5 shrink-0 text-action"
                aria-hidden="true"
              />
              {clinic.isSample ? `${clinic.area} — নমুনা এলাকা` : clinic.area}
            </p>
            <p className="text-base text-foreground">
              DGHS নিবন্ধন কোড: {clinic.dghsCode ?? "তথ্য পাওয়া যায়নি"}
            </p>
            {clinic.mapsUrl ? (
              <LinkButton
                href={clinic.mapsUrl}
                variant="action"
                size="lg"
                target="_blank"
                rel="noopener noreferrer"
              >
                Google Maps-এ যাওয়ার পথ
              </LinkButton>
            ) : (
              <p className="text-sm text-muted-foreground">
                মানচিত্রের তথ্য পাওয়া যায়নি।
              </p>
            )}
          </div>
        </div>
        <p className="rounded-lg border border-border bg-background px-4 py-3 text-sm text-muted-foreground sm:text-base">
          ছবিটি প্রতীকী। এই নমুনা রেকর্ড বাস্তব প্রতিষ্ঠানের বিবরণ, নিবন্ধন বা সেবার
          নিশ্চয়তা দেয় না।
        </p>
      </div>
    </section>
  )
}
