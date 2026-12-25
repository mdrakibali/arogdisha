"use client"

import { useRouter } from "next/navigation"
import { Tabs, TabsList, TabsTrigger } from "@arogdisha/ui/components/ui/tabs"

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
  return (
    <Tabs
      value={status ?? "all"}
      onValueChange={(value) => {
        if (typeof value !== "string") return
        const params = new URLSearchParams()
        if (value !== "all") params.set("status", value)
        if (category) params.set("category", category)
        router.push(params.size ? `${pathname}?${params}` : pathname, {
          scroll: false,
        })
      }}
    >
      <TabsList
        aria-label={label}
        className="flex h-auto max-w-full flex-nowrap gap-1.5 overflow-x-auto bg-transparent p-0 pb-1 sm:flex-wrap sm:pb-0"
      >
        <TabsTrigger
          value="all"
          className="min-h-9 shrink-0 rounded-full border border-border px-3.5 text-sm whitespace-nowrap data-[state=active]:border-action data-[state=active]:bg-accent data-[state=active]:text-primary sm:rounded-lg"
        >
          সব
        </TabsTrigger>
        {options.map(({ value, label }) => (
          <TabsTrigger
            key={value}
            value={value}
            className="min-h-9 shrink-0 rounded-full border border-border px-3.5 text-sm whitespace-nowrap data-[state=active]:border-action data-[state=active]:bg-accent data-[state=active]:text-primary sm:rounded-lg"
          >
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}
