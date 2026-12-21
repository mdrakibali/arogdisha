import { HeroSearchSection } from "@/components/home/hero-search-section"
import { ServiceCategoriesSection } from "@/components/home/service-categories-section"
import { HomeSkeleton } from "@/components/loading/home-skeleton"

// Hero and categories are static, so only the data-driven sections skeleton.
export default function Loading() {
  return (
    <>
      <HeroSearchSection />
      <ServiceCategoriesSection />
      <HomeSkeleton />
    </>
  )
}
