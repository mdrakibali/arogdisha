import { DirectorySkeleton } from "@/components/loading/directory-skeleton"

export default function Loading() {
  return (
    <DirectorySkeleton name="টেস্টের দাম লোড হচ্ছে" filters={3} variant="table" />
  )
}
