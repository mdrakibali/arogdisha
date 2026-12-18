import { notFound } from "next/navigation"

import { DoctorSourceSection } from "@/components/doctors/doctor-source-section"
import { DoctorChambersSection } from "@/components/doctors/profile/doctor-chambers-section"
import { DoctorProfileHeader } from "@/components/doctors/profile/doctor-profile-header"
import { DoctorQualificationsSection } from "@/components/doctors/profile/doctor-qualifications-section"
import { DoctorReviewsSection } from "@/components/doctors/profile/doctor-reviews-section"
import { EntityImageGallery } from "@/components/shared/entity-image-gallery"
import { DOCTOR_PROFILES } from "@/mocks/doctor.mock"
import { getEntityGalleryImages } from "@/mocks/gallery.mock"

interface DoctorProfilePageProps {
  readonly params: Promise<{ readonly slug: string }>
}

export async function generateMetadata({ params }: DoctorProfilePageProps) {
  const { slug } = await params
  const doctor = DOCTOR_PROFILES.find((item) => item.slug === slug)
  if (!doctor) {
    return { title: "ডাক্তার পাওয়া যায়নি | আরোগদিশা" }
  }
  return {
    title: `${doctor.name} | আরোগদিশা`,
    description: `${doctor.name} (${doctor.specialty}) — ${doctor.degrees}, ${doctor.chamberName}`,
  }
}

export default async function DoctorProfilePage({
  params,
}: DoctorProfilePageProps) {
  const { slug } = await params
  const doctor = DOCTOR_PROFILES.find((item) => item.slug === slug)

  if (!doctor) {
    notFound()
  }

  return (
    <>
      <DoctorProfileHeader doctor={doctor} />
      <DoctorQualificationsSection doctor={doctor} />
      <DoctorChambersSection
        chambers={doctor.chambers}
        doctorSlug={doctor.slug}
        doctorName={doctor.name}
      />
      <EntityImageGallery
        headingId="doctor-gallery-heading"
        title="চেম্বার ও পরামর্শ পরিবেশ"
        subtitle="চিকিৎসকের চেম্বার ও সেবা পরিবেশের প্রতীকী ছবি"
        images={getEntityGalleryImages("doctor")}
        muted
      />
      <DoctorReviewsSection
        defaultReviews={doctor.defaultReviews}
        demoReviews={doctor.demoReviews}
      />
      <DoctorSourceSection />
    </>
  )
}
