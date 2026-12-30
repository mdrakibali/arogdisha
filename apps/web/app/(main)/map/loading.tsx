import { RouteSkeleton } from "@/components/loading/directory-skeleton"
import { Skeleton } from "@arogdisha/ui/components/ui/skeleton"

export default function Loading() {
  return (
    <RouteSkeleton name="ম্যাপ আসছে">
      <div className="mx-auto max-w-[1240px] sm:px-4 sm:py-4 md:px-6 xl:px-8">
        <Skeleton className="h-[calc(100dvh-7.5rem)] min-h-[30rem] w-full rounded-none sm:h-[calc(100dvh-8.5rem)] sm:rounded-xl" />
      </div>
    </RouteSkeleton>
  )
}
