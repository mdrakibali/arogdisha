import { DirectorySkeleton } from "@/components/loading/directory-skeleton"

export default function Loading() {
  return (
    <DirectorySkeleton name="অ্যাম্বুলেন্স লোড হচ্ছে" filters={5} variant="rows" />
  )
}
