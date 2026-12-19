import { DirectorySkeleton } from "@/components/loading/directory-skeleton"

export default function Loading() {
  return (
    <DirectorySkeleton name="ডাক্তার লোড হচ্ছে" filters={5} variant="doctor" />
  )
}
