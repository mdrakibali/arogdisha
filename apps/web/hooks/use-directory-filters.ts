"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import type { UpazilaItem } from "@arogdisha/contracts"

import type { FilterGroupConfig } from "@/types/filter.type"
import { queryValue, type RouteQuery } from "@/lib/route-query"

type Option = { value: string; label: string }

function serializeQuery(query: RouteQuery) {
  return Object.entries(query)
    .map(([key, value]) => `${key}=${queryValue(value) ?? ""}`)
    .sort()
    .join("&")
}

export function useDirectoryFilters(
  pathname: string,
  query: RouteQuery,
  upazilas: readonly UpazilaItem[],
) {
  const router = useRouter()
  const queryKey = serializeQuery(query)
  const [lastQueryKey, setLastQueryKey] = useState(queryKey)
  const [searchQuery, setSearchQuery] = useState(queryValue(query.q) ?? "")
  const [selectedArea, setSelectedArea] = useState(
    queryValue(query.upazila) ?? "all",
  )
  const [draft, setDraft] = useState<RouteQuery>(query)

  if (queryKey !== lastQueryKey) {
    setLastQueryKey(queryKey)
    setSearchQuery(queryValue(query.q) ?? "")
    setSelectedArea(queryValue(query.upazila) ?? "all")
    setDraft(query)
  }

  const areaOptions = [
    { value: "all", label: "উপজেলা: সব" },
    ...upazilas.map((area) => ({ value: area.slug, label: area.name })),
  ]

  function navigate(changes: RouteQuery) {
    const params = new URLSearchParams()
    for (const [key, value] of Object.entries(changes)) {
      const text = queryValue(value)
      if (key !== "page" && text && text !== "all") params.set(key, text)
    }
    router.push(params.size ? `${pathname}?${params}` : pathname, {
      scroll: false,
    })
  }

  function apply(changes: RouteQuery = {}) {
    navigate({
      ...draft,
      q: searchQuery,
      upazila: selectedArea,
      ...changes,
    })
  }

  function reset() {
    setSearchQuery("")
    setSelectedArea("all")
    setDraft({})
    navigate({})
  }

  function setFilter(name: string, value: string) {
    setDraft((previous) => ({ ...previous, [name]: value }))
  }

  function group(
    name: string,
    title: string,
    options: readonly Option[],
  ): FilterGroupConfig {
    const value = name === "upazila" ? selectedArea : queryValue(draft[name])
    const selectedIds = value && value !== "all" ? [value] : []
    return {
      id: name,
      title,
      options: options.map((option) => ({
        id: option.value,
        label: option.label,
      })),
      selectedIds,
      onToggle: (id) => {
        const next = id === value ? "" : id
        if (name === "upazila") setSelectedArea(next || "all")
        else setFilter(name, next)
      },
    }
  }

  return {
    searchQuery,
    setSearchQuery,
    selectedArea,
    setSelectedArea,
    areaOptions,
    apply,
    reset,
    setFilter,
    group,
    areaGroup: group("upazila", "এলাকা", areaOptions.slice(1)),
    value: (name: string) => queryValue(draft[name]) ?? "",
  }
}
