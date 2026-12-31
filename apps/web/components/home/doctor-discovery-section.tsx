import type { DoctorSummary } from "@arogdisha/contracts"
import { HomeDoctorCard } from "@/components/home/doctor-card"
import { CardSlider } from "@/components/shared/card-slider"
import { LinkButton } from "@/components/shared/link-button"

type DoctorDiscoverySectionProps = {
  readonly doctors: readonly DoctorSummary[]
  /** Set when the list holds the doctors who sit today. */
  readonly todayLabel: string | null
}

export function DoctorDiscoverySection({
  doctors,
  todayLabel,
}: DoctorDiscoverySectionProps) {
  return (
    <section
      data-tour="doctor-discovery"
      aria-labelledby="doctor-discovery-heading"
      className="bg-background py-7 sm:py-12"
    >
      <CardSlider
        headingId="doctor-discovery-heading"
        title={
          todayLabel ? `আজ ${todayLabel} যাঁরা বসেন` : "ঠাকুরগাঁওয়ের ডাক্তার খুঁজুন"
        }
        description="প্রকাশিত সময়সূচি থেকে নেওয়া। যাওয়ার আগে ফোন করে সময় জেনে নিন।"
        action={
          <LinkButton
            href={todayLabel ? "/doctors?day=today" : "/doctors"}
            variant="outline"
            size="lg"
          >
            {todayLabel ? "আজকের সবাই" : "সব ডাক্তার"}
          </LinkButton>
        }
      >
        {doctors.map((doctor) => (
          <HomeDoctorCard key={doctor.id} doctor={doctor} />
        ))}
      </CardSlider>
    </section>
  )
}
