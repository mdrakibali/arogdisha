import Link from "next/link"

import { BloodBankSourceSection } from "@/components/blood-banks/blood-bank-source-section"
import { BloodBankDetailHero } from "@/components/blood-banks/detail/blood-bank-detail-hero"
import { BloodBankDetailIntro } from "@/components/blood-banks/detail/blood-bank-detail-intro"
import { BloodBankInfoPanel } from "@/components/blood-banks/detail/blood-bank-info-panel"
import { BloodBankServicesSection } from "@/components/blood-banks/detail/blood-bank-services-section"
import { EntityImageGallery } from "@/components/shared/entity-image-gallery"
import { PublicReviewsSection } from "@/components/shared/public-reviews-section"
import {
  BLOOD_BANK_DETAIL_PROFILES,
  findBloodBankBySlug,
} from "@/mocks/blood-bank.mock"
import { getEntityGalleryImages } from "@/mocks/gallery.mock"

interface BloodBankDetailPageProps {
  readonly params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return BLOOD_BANK_DETAIL_PROFILES.map((profile) => ({
    slug: profile.slug,
  }))
}

export async function generateMetadata({ params }: BloodBankDetailPageProps) {
  const { slug } = await params
  const profile = findBloodBankBySlug(slug)

  return {
    title: profile
      ? `${profile.name} | আরোগদিশা`
      : "ব্লাড ব্যাংকের বিস্তারিত | আরোগদিশা",
    description: profile
      ? `${profile.name} — রক্ত পরিসঞ্চালন কেন্দ্রের প্রকাশিত যোগাযোগ, সেবা, ফি ও শর্তাবলি।`
      : "ব্লাড ব্যাংকের প্রকাশিত যোগাযোগ ও সেবার তথ্য দেখুন।",
  }
}

export default async function BloodBankDetailPage({
  params,
}: BloodBankDetailPageProps) {
  const { slug } = await params
  const profile = findBloodBankBySlug(slug)

  if (!profile) {
    return (
      <section className="bg-background py-12">
        <div className="container flex flex-col gap-4">
          <h1 className="text-3xl font-bold text-primary">
            ব্লাড ব্যাংকটি পাওয়া যায়নি
          </h1>
          <Link
            href="/blood-banks"
            className="inline-flex min-h-11 w-fit items-center rounded-md px-2 text-action underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
          >
            ব্লাড ব্যাংকের তালিকায় ফিরে যান
          </Link>
        </div>
      </section>
    )
  }

  return (
    <div className="bg-background">
      <BloodBankDetailIntro name={profile.name} />
      <BloodBankDetailHero />
      <BloodBankInfoPanel profile={profile} />
      <EntityImageGallery
        headingId="blood-bank-gallery-heading"
        title="ব্লাড ব্যাংকের চিত্র"
        subtitle="রক্ত স্ক্রিনিং ল্যাব, সংরক্ষণ ইউনিট ও দাতা সেবা কক্ষ (প্রতীকী ছবি)"
        images={getEntityGalleryImages("blood-bank")}
        muted
      />
      <BloodBankServicesSection
        services={profile.services}
        termsAndConditions={profile.termsAndConditions}
      />
      <PublicReviewsSection
        headingId="blood-bank-reviews-heading"
        approvedReviews={profile.approvedReviews}
        showReviewActions
      />
      <BloodBankSourceSection
        sourceLabel={`DGHS Facility Registry — ${profile.dghsCode}`}
        sourceUrl={profile.sourceUrl}
      />
    </div>
  )
}
