import { Skeleton } from "@arogdisha/ui/components/ui/skeleton"

import { RouteSkeleton, SkeletonHeading } from "./directory-skeleton"

export function AccountSkeleton({
  name,
  form = false,
  activity = false,
}: {
  name: string
  form?: boolean
  activity?: boolean
}) {
  return (
    <RouteSkeleton name={name}>
      <SkeletonHeading />
      <section className="container grid items-start gap-6 py-10 lg:grid-cols-12">
        {!form ? (
          <aside className="space-y-3 rounded-xl border border-border bg-card p-4 lg:col-span-3">
            {[1, 2, 3, 4].map((item) => (
              <Skeleton className="h-11 w-full" key={item} />
            ))}
          </aside>
        ) : null}
        <div
          className={
            form
              ? "space-y-4 rounded-xl border border-border bg-card p-6 lg:col-span-8"
              : "space-y-4 rounded-xl border border-border bg-card p-6 lg:col-span-9"
          }
        >
          <Skeleton className="h-8 w-48" />
          {Array.from({ length: form ? 6 : 3 }, (_, index) => (
            <Skeleton
              className={activity ? "h-24 w-full" : "h-12 w-full"}
              key={index}
            />
          ))}
          <Skeleton className="h-11 w-36" />
        </div>
        {form ? (
          <aside className="space-y-3 rounded-xl border border-border bg-card p-5 lg:col-span-4">
            <Skeleton className="h-7 w-36" />
            <Skeleton className="h-24 w-full" />
          </aside>
        ) : null}
      </section>
    </RouteSkeleton>
  )
}

export function LoginSkeleton() {
  return (
    <RouteSkeleton name="প্রবেশের তথ্য লোড হচ্ছে">
      <section className="bg-muted py-12 sm:py-16">
        <div className="container grid items-center gap-10 lg:grid-cols-12">
          <Skeleton className="aspect-[16/10] w-full rounded-2xl bg-background lg:col-span-7" />
          <div className="space-y-5 rounded-2xl border border-border bg-card p-6 sm:p-8 lg:col-span-5">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-10 w-56 max-w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-11 w-full" />
          </div>
        </div>
      </section>
    </RouteSkeleton>
  )
}
