import { DirectorySkeleton } from "@/components/loading/directory-skeleton"

export default function Loading() {
  return (
    <DirectorySkeleton name="অনুসন্ধান লোড হচ্ছে" filters={1} variant="search" />
  )
}
