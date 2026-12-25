"use client"

import { useRouter } from "next/navigation"
import { cn } from "cn"

export function AccountStatusTabs({
  pathname,
  label,
  status,
  category,
  options,
}: {
  pathname: string
  label: string
  status?: string
  category?: string
  options: readonly { value: string; label: string }[]
}) {
  const router = useRouter()
  const current = status ?? "all"

  function select(value: string) {
    const params = new URLSearchParams()
    if (value !== "all") params.set("status", value)
    if (category) params.set("category", category)
    router.push(params.size ? `${pathname}?${params}` : pathname, {
      scroll: false,
    })
  }

  const allOptions = [{ value: "all", label: "সব" }, ...options]

  return (
    <div
      role="group"
      aria-label={label}
      className="flex flex-wrap items-center gap-2"
    >
      {allOptions.map((option) => {
        const active = current === option.value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => select(option.value)}
            className={cn(
              "inline-flex min-h-9 items-center rounded-full border px-4 py-1.5 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              active
                ? "border-action bg-accent font-semibold text-primary"
                : "border-border bg-background text-muted-foreground hover:border-action/40 hover:text-primary",
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
