import Link from "next/link"

import { ClinicContactSection } from "@/components/clinics/profile/clinic-contact-section"
import { ClinicDoctorsSection } from "@/components/clinics/profile/clinic-doctors-section"
import { ClinicProfileHeader } from "@/components/clinics/profile/clinic-profile-header"
import { ClinicReviewsSection } from "@/components/clinics/profile/clinic-reviews-section"
import { ClinicSourceSection } from "@/components/clinics/profile/clinic-source-section"
import { ClinicTestPricesSection } from "@/components/clinics/profile/clinic-test-prices-section"
import { EntityImageGallery } from "@/components/shared/entity-image-gallery"
import { CLINIC_DIRECTORY_ITEMS } from "@/mocks/clinic.mock"
import { getEntityGalleryImages } from "@/mocks/gallery.mock"

interface ClinicDetailPageProps {
  readonly params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return CLINIC_DIRECTORY_ITEMS.map((clinic) => ({ slug: clinic.id }))
}

export async function generateMetadata({ params }: ClinicDetailPageProps) {
  const { slug } = await params
  const clinic = CLINIC_DIRECTORY_ITEMS.find((item) => item.id === slug)

  return {
    title: clinic ? `${clinic.name} | আরোগদিশা` : "ক্লিনিকের তথ্য | আরোগদিশা",
  }
}

export default async function ClinicDetailPage({
  params,
}: ClinicDetailPageProps) {
  const { slug } = await params
  const clinic = CLINIC_DIRECTORY_ITEMS.find((item) => item.id === slug)

  if (!clinic) {
    return (
      <section className="bg-background py-12">
        <div className="container flex flex-col gap-4">
          <h1 className="text-3xl font-bold text-primary">
            প্রতিষ্ঠানটি পাওয়া যায়নি
          </h1>
          <Link
            href="/clinics"
            className="inline-flex min-h-11 w-fit items-center rounded-md px-2 text-action underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
          >
            ক্লিনিকের তালিকায় ফিরে যান
          </Link>
        </div>
      </section>
    )
  }

  return (
    <>
      <ClinicProfileHeader clinic={clinic} />
      <EntityImageGallery
        headingId="clinic-gallery-heading"
        title="প্রতিষ্ঠানের চিত্র"
        subtitle="পরীক্ষাগার, নমুনা সংগ্রহ ও সেবার পরিবেশ (প্রতীকী ছবি)"
        images={getEntityGalleryImages("clinic")}
        muted
      />
      <ClinicTestPricesSection
        tests={clinic.testPrices}
        isDemo={clinic.isSample}
      />
      <ClinicContactSection contact={clinic.contact} />
      <ClinicDoctorsSection />
      <ClinicReviewsSection
        approvedReviews={clinic.approvedReviews}
        demoReviews={clinic.isSample ? clinic.demoReviews : undefined}
      />
      <ClinicSourceSection isDemo={clinic.isSample} />
    </>
  )
}
