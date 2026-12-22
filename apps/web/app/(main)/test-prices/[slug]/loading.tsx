import { DirectorySkeleton } from "@/components/loading/directory-skeleton"

export default function Loading() {
  return (
    <DirectorySkeleton
      name="পরীক্ষার মূল্য লোড হচ্ছে"
      filters={3}
      variant="table"
    />
  )
}
