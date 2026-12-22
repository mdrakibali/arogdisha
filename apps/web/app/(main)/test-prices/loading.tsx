import { DirectorySkeleton } from "@/components/loading/directory-skeleton"

export default function Loading() {
  return (
    <DirectorySkeleton
      name="মেডিকেল পরীক্ষা লোড হচ্ছে"
      filters={4}
      variant="tests"
    />
  )
}
