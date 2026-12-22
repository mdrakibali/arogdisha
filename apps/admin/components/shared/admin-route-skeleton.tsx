import { Skeleton } from "@arogdisha/ui/components/ui/skeleton"

const lines = [0, 1, 2, 3, 4]
const cards = [0, 1, 2, 3]

type Layout = "dashboard" | "table" | "editor" | "split" | "cards"

export function AdminRouteSkeleton({ layout }: { layout: Layout }) {
  return (
    <div aria-busy="true" className="space-y-6">
      <span className="sr-only" role="status">
        অ্যাডমিন পৃষ্ঠা লোড হচ্ছে
      </span>
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-5 w-full max-w-md" />
      </div>
      {layout === "dashboard" && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((index) => (
              <Skeleton key={index} className="h-28 rounded-xl" />
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-[7fr_5fr]">
            <Skeleton className="h-80 rounded-xl" />
            <Skeleton className="h-80 rounded-xl" />
          </div>
        </>
      )}
      {layout === "cards" && (
        <div className="grid gap-4 md:grid-cols-2">
          {cards.map((index) => (
            <Skeleton key={index} className="h-36 rounded-xl" />
          ))}
        </div>
      )}
      {layout === "split" && (
        <div className="grid gap-6 lg:grid-cols-[7fr_5fr]">
          <EditorCard />
          <EditorCard />
        </div>
      )}
      {layout === "editor" && <EditorCard />}
      {(layout === "table" || layout === "dashboard") && (
        <div className="space-y-4 rounded-xl border border-border bg-card p-6">
          <Skeleton className="h-6 w-44" />
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-10 w-full max-w-xs" />
            <Skeleton className="h-10 w-40" />
            <Skeleton className="h-10 w-40" />
          </div>
          <div className="divide-y divide-border rounded-lg border border-border">
            {lines.map((index) => (
              <div
                key={index}
                className="grid grid-cols-3 gap-2 p-4 sm:grid-cols-5"
              >
                <Skeleton className="h-5 w-full max-w-36" />
                <Skeleton className="h-5 w-full max-w-24" />
                <Skeleton className="h-5 w-full max-w-24" />
                <Skeleton className="hidden h-5 max-w-20 sm:block" />
                <Skeleton className="hidden h-5 max-w-20 sm:block" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function EditorCard() {
  return (
    <div className="space-y-5 rounded-xl border border-border bg-card p-6">
      <Skeleton className="h-6 w-48" />
      <div className="grid gap-5 sm:grid-cols-2">
        {cards.map((index) => (
          <div className="space-y-2" key={index}>
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 w-full" />
          </div>
        ))}
      </div>
      <Skeleton className="h-20 w-full rounded-lg" />
      <Skeleton className="h-10 w-36" />
    </div>
  )
}
