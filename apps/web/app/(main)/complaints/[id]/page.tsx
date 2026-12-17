import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { EntityImageGallery } from "@/components/shared/entity-image-gallery"
import {
  findComplaintById,
  PUBLIC_COMPLAINT_ITEMS,
} from "@/mocks/complaint.mock"
import { getEntityGalleryImages } from "@/mocks/gallery.mock"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { Button } from "@arogdisha/ui/components/ui/button"

interface ComplaintDetailPageProps {
  readonly params: Promise<{ id: string }>
}

export function generateStaticParams() {
  return PUBLIC_COMPLAINT_ITEMS.map((item) => ({ id: item.id }))
}

export async function generateMetadata({ params }: ComplaintDetailPageProps) {
  const { id } = await params
  const complaint = findComplaintById(id)

  return {
    title: complaint
      ? `${complaint.topicLabel} — অভিযোগের বিস্তারিত | আরোগদিশা`
      : "অভিযোগের বিস্তারিত | আরোগদিশা",
    description: complaint
      ? complaint.summary
      : "প্রকাশিত অভিযোগের বিস্তারিত তথ্য।",
  }
}

export default async function ComplaintDetailPage({
  params,
}: ComplaintDetailPageProps) {
  const { id } = await params
  const complaint = findComplaintById(id)

  if (!complaint) {
    return (
      <section className="bg-background py-12">
        <div className="container flex flex-col gap-4">
          <h1 className="text-3xl font-bold text-primary">
            অভিযোগটি পাওয়া যায়নি
          </h1>
          <Link
            href="/complaints"
            className="inline-flex min-h-11 w-fit items-center rounded-md px-2 text-action underline-offset-4 hover:underline"
          >
            অভিযোগের তালিকায় ফিরে যান
          </Link>
        </div>
      </section>
    )
  }

  return (
    <div className="bg-background">
      <section
        aria-labelledby="complaint-detail-heading"
        className="bg-muted py-9"
      >
        <div className="container space-y-3.5">
          <nav
            aria-label="ব্রেডক্রাম্ব"
            className="flex flex-wrap items-center gap-2 text-sm font-medium text-muted-foreground sm:text-base"
          >
            <Link href="/" className="rounded-sm hover:text-primary">
              হোম
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/complaints" className="rounded-sm hover:text-primary">
              অভিযোগ
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground">বিস্তারিত</span>
          </nav>

          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="secondary">{complaint.facilityLabel}</Badge>
            <span className="text-sm text-muted-foreground sm:text-base">
              {complaint.dateLabel}
            </span>
          </div>

          <h1
            id="complaint-detail-heading"
            className="text-3xl font-bold leading-tight text-primary sm:text-4xl"
          >
            {complaint.topicLabel}
          </h1>
          <p className="text-base text-muted-foreground sm:text-lg">
            <Link
              href={complaint.facilityHref}
              className="text-action underline-offset-4 hover:underline"
            >
              {complaint.facilityName}
            </Link>
          </p>
        </div>
      </section>

      <section className="py-10">
        <div className="container max-w-4xl space-y-6">
          <article className="space-y-5 rounded-xl border border-border bg-card p-6">
            <EntityImageGallery
              headingId="complaint-gallery-heading"
              title="সংযুক্ত প্রমাণচিত্র ও প্রাসঙ্গিক ছবি"
              subtitle="অভিযোগের সাথে সংযুক্ত একাধিক প্রতীকী প্রমাণচিত্র"
              images={getEntityGalleryImages("complaint", {
                src: complaint.imageSrc,
                alt: complaint.imageAlt,
              })}
            />

            <div className="space-y-3">
              <h2 className="text-xl font-bold text-primary sm:text-2xl">
                অভিযোগের বিবরণ
              </h2>
              <p className="text-base leading-relaxed text-foreground sm:text-lg">
                {complaint.fullDescription}
              </p>
              <div className="rounded-lg bg-muted p-4 text-sm text-muted-foreground sm:text-base">
                {complaint.moderationNote}
              </div>
            </div>
          </article>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="outline"
              size="lg"
              className="gap-2 text-primary"
              render={<Link href="/complaints" />}
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span>অভিযোগের তালিকায় ফিরে যান</span>
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="text-primary"
              render={<Link href="/complaint-guidance" />}
            >
              সরকারি অভিযোগের নির্দেশনা দেখুন
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
