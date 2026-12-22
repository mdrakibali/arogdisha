import { DirectorySkeleton } from "@/components/loading/directory-skeleton"

export default function Loading() {
  return (
    <DirectorySkeleton name="ব্লাড ব্যাংক লোড হচ্ছে" filters={1} variant="rows" />
  )
}
