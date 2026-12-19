import type { ReactNode } from "react"

import { Skeleton } from "@arogdisha/ui/components/ui/skeleton"

export function RouteSkeleton({
  name,
  children,
}: {
  name: string
  children: ReactNode
}) {
  return (
    <div
      role="status"
      aria-label={name}
      aria-busy="true"
      data-route-skeleton={name}
    >
      <div
        aria-hidden="true"
        className="motion-reduce:[&_[data-slot=skeleton]]:animate-none"
      >
        {children}
      </div>
    </div>
  )
}

export function SkeletonHeading({
  form = 0,
  search = false,
}: {
  form?: number
  search?: boolean
}) {
  return (
    <section className="bg-muted py-9">
      <div className="container space-y-3.5">
        <Skeleton className="h-5 w-32 bg-background" />
        <Skeleton className="h-10 w-56 max-w-full bg-background" />
        <Skeleton className="h-6 w-full max-w-lg bg-background" />
        {form || search ? (
          <div className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-card p-4">
            {search ? <Skeleton className="h-11 min-w-48 flex-1" /> : null}
            {Array.from({ length: form }, (_, index) => (
              <Skeleton key={index} className="h-11 w-32" />
            ))}
            <Skeleton className="h-11 w-28" />
          </div>
        ) : null}
      </div>
    </section>
  )
}

export function DirectorySkeleton({
  name,
  filters = 1,
  variant = "rows",
}: {
  name: string
  filters?: number
  variant?: "rows" | "doctor" | "search" | "table" | "tests"
}) {
  return (
    <RouteSkeleton name={name}>
      {variant === "table" ? (
        <SkeletonHeading form={filters} />
      ) : (
        <section className="bg-muted py-9">
          <div className="container space-y-3.5">
            <Skeleton className="h-5 w-32 bg-background" />
            <Skeleton className="h-10 w-56 max-w-full bg-background" />
            <Skeleton className="h-6 w-full max-w-lg bg-background" />
            <div className="flex flex-col gap-3 rounded-xl border border-border bg-background p-2.5 lg:flex-row lg:items-center">
              <Skeleton className="h-11 flex-1" />
              <Skeleton className="h-12 w-full lg:w-80" />
              <Skeleton className="h-12 w-full lg:w-48" />
            </div>
            {variant === "rows" || variant === "doctor" ? (
              <Skeleton className="h-11 w-44 bg-background" />
            ) : null}
          </div>
        </section>
      )}
      <section className="container grid items-start gap-6 py-10 lg:grid-cols-12">
        {variant === "doctor" || variant === "rows" ? (
          <aside className="flex flex-col gap-3.5 rounded-xl border border-border bg-background p-4.5 lg:col-span-3">
            <Skeleton className="h-8 w-24" />
            {[1, 2, 3, 4, 5].map((item) => (
              <Skeleton className="h-9 w-full" key={item} />
            ))}
            <Skeleton className="h-12 w-full" />
          </aside>
        ) : null}
        <div
          className={
            variant === "doctor" || variant === "rows"
              ? "space-y-4 lg:col-span-9"
              : "space-y-6 lg:col-span-12"
          }
        >
          {variant === "search" ? (
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 4].map((item) => (
                <Skeleton className="h-11 w-28" key={item} />
              ))}
            </div>
          ) : null}
          <Skeleton className="h-8 w-48" />
          <div
            className={
              variant === "table"
                ? "space-y-1 rounded-xl border border-border p-3"
                : "space-y-4"
            }
          >
            {[1, 2, 3].map((item) => (
              <div
                className="flex flex-col gap-5 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center"
                key={item}
              >
                {variant === "doctor" ? (
                  <Skeleton className="h-[150px] w-full shrink-0 sm:w-[200px]" />
                ) : null}
                {variant === "rows" ? (
                  <Skeleton className="size-[68px] shrink-0" />
                ) : null}
                <div className="min-w-0 flex-1 space-y-3">
                  <Skeleton className="h-6 w-48 max-w-full" />
                  {variant !== "tests" ? (
                    <Skeleton className="h-5 w-64 max-w-full" />
                  ) : null}
                </div>
                {variant !== "tests" ? (
                  <Skeleton className="h-11 w-full shrink-0 sm:w-44" />
                ) : null}
              </div>
            ))}
          </div>
          {variant !== "search" ? <Skeleton className="h-11 w-32" /> : null}
        </div>
      </section>
    </RouteSkeleton>
  )
}
