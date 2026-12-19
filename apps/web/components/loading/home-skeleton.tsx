import { RouteSkeleton } from "@/components/loading/directory-skeleton"
import { Skeleton } from "@arogdisha/ui/components/ui/skeleton"

export function HomeSkeleton() {
  return (
    <>
      <RouteSkeleton name="হোম পেজের তথ্য লোড হচ্ছে">
        <section className="container grid items-center gap-8 py-12 md:py-16 lg:grid-cols-2 lg:gap-14">
          <Skeleton className="aspect-[560/340] w-full rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-11 w-40" />
          </div>
        </section>
        <section className="bg-muted py-12 md:py-16">
          <div className="container space-y-6">
            <Skeleton className="h-9 w-52 bg-background" />
            <div className="grid gap-6 md:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <Skeleton
                  key={item}
                  className="h-64 rounded-2xl bg-background"
                />
              ))}
            </div>
          </div>
        </section>
      </RouteSkeleton>
    </>
  )
}
