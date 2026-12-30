import { DirectorySkeleton } from "@/components/loading/directory-skeleton"

export default function Loading() {
  return (
    <DirectorySkeleton name="কাছের সেবা আসছে" filters={1} variant="table" />
  )
}
