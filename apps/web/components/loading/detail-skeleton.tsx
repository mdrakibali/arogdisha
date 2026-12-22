import { Skeleton } from "@arogdisha/ui/components/ui/skeleton"

import { RouteSkeleton, SkeletonHeading } from "./directory-skeleton"

type DetailKind =
  | "doctor"
  | "clinic"
  | "hospital"
  | "blood-bank"
  | "pharmacy"
  | "ambulance"
  | "guide"
  | "emergency"

function DetailCards({
  count = 2,
  grid = "md:grid-cols-2",
}: {
  count?: number
  grid?: string
}) {
  return (
    <section className="container space-y-5 py-9">
      <Skeleton className="h-8 w-56 max-w-full" />
      <div className={`grid gap-5 ${grid}`}>
        {Array.from({ length: count }, (_, index) => (
          <div
            className="space-y-4 rounded-xl border border-border bg-card p-5"
            key={index}
          >
            <Skeleton className="h-6 w-44 max-w-full" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-11 w-36" />
          </div>
        ))}
      </div>
    </section>
  )
}

export function DetailSkeleton({
  name,
  kind,
}: {
  name: string
  kind: DetailKind
}) {
  const profile =
    kind === "doctor" ||
    kind === "clinic" ||
    kind === "hospital" ||
    kind === "blood-bank" ||
    kind === "guide"
  return (
    <RouteSkeleton name={name}>
      <SkeletonHeading />
      {profile ? (
        <div className="bg-muted py-6">
          <div
            className={
              kind === "doctor"
                ? "container grid items-center gap-6 lg:grid-cols-[250px_1fr]"
                : "container grid items-center gap-6 lg:grid-cols-2"
            }
          >
            <Skeleton
              className={
                kind === "doctor"
                  ? "h-[260px] w-full bg-background sm:w-[250px]"
                  : kind === "clinic"
                    ? "aspect-[4/3] w-full bg-background"
                    : "aspect-[16/9] w-full bg-background"
              }
            />
            <div className="space-y-4">
              <Skeleton className="h-10 w-72 max-w-full bg-background" />
              <Skeleton className="h-6 w-4/5 bg-background" />
              <Skeleton className="h-6 w-2/3 bg-background" />
              <Skeleton className="h-11 w-44 bg-background" />
            </div>
          </div>
        </div>
      ) : null}
      {kind === "hospital" ? (
        <div className="container flex flex-wrap gap-3 py-4">
          {[1, 2, 3, 4, 5].map((index) => (
            <Skeleton className="h-10 w-24" key={index} />
          ))}
        </div>
      ) : null}
      <DetailCards
        count={kind === "hospital" || kind === "emergency" ? 3 : 2}
        grid={
          kind === "hospital" || kind === "emergency"
            ? "md:grid-cols-3"
            : "md:grid-cols-2"
        }
      />
      {kind === "doctor" || kind === "clinic" || kind === "blood-bank" ? (
        <DetailCards grid="lg:grid-cols-[1fr_2fr]" />
      ) : null}
    </RouteSkeleton>
  )
}
