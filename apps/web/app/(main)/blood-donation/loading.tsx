import { DirectorySkeleton } from "@/components/loading/directory-skeleton"

export default function Loading() {
  return (
    <DirectorySkeleton
      name="রক্তদাতার তালিকা আসছে"
      filters={2}
      variant="table"
    />
  )
}
