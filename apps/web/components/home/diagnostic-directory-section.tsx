import type { PublicFacilityListItem } from "@arogdisha/contracts"
import { HomeClinicCard } from "@/components/home/clinic-card"
import { CardSlider } from "@/components/shared/card-slider"
import { LinkButton } from "@/components/shared/link-button"

export function DiagnosticDirectorySection({
  centers,
}: {
  readonly centers: readonly PublicFacilityListItem[]
}) {
  return (
    <section
      data-tour="diagnostic-directory"
      aria-labelledby="diagnostic-directory-heading"
      className="bg-muted py-7 sm:py-12"
    >
      <CardSlider
        headingId="diagnostic-directory-heading"
        title="ক্লিনিক ও ডায়াগনস্টিক সেন্টার"
        description="ফোন করুন বা নামে চেপে ডাক্তার, সেবা ও ঠিকানা দেখুন।"
        action={
          <LinkButton href="/clinics" variant="outline" size="lg">
            সব সেন্টার
          </LinkButton>
        }
      >
        {centers.map((center) => (
          <HomeClinicCard key={center.id} clinic={center} />
        ))}
      </CardSlider>
    </section>
  )
}
