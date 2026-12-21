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
      <TabsList aria-label={label} className="h-auto min-h-11 flex-wrap">
        <TabsTrigger value="all" className="min-h-9 px-3">
          সব
        </TabsTrigger>
        {options.map(({ value, label }) => (
          <TabsTrigger key={value} value={value} className="min-h-9 px-3">
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}
