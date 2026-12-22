"use client"

import { Tabs, TabsList, TabsTrigger } from "@arogdisha/ui/components/ui/tabs"
import { useAdminFilters } from "@/lib/use-admin-filters"

export function TransportTabs() {
  const { params, update } = useAdminFilters()
  return (
    <Tabs
      value={params.get("kind") === "ambulance" ? "ambulance" : "pharmacy"}
      onValueChange={(value) => {
        if (typeof value === "string") update("kind", value)
      }}
    >
      <TabsList aria-label="সেবার ধরন">
        <TabsTrigger value="pharmacy">ফার্মেসি</TabsTrigger>
        <TabsTrigger value="ambulance">অ্যাম্বুলেন্স</TabsTrigger>
      </TabsList>
    </Tabs>
  )
}
