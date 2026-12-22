"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useRef, useEffect, useState } from "react"

export function useAdminFilters() {
  const pathname = usePathname()
  const params = useSearchParams()
  const router = useRouter()
  const query = params.get("q") ?? ""
  const [searchState, setSearchState] = useState({ query, value: query })
  const search = searchState.query === query ? searchState.value : query
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [pathname, query])

  function replace(values: Record<string, string>) {
    const next = new URLSearchParams(params)
    next.delete("page")
    for (const [key, value] of Object.entries(values)) {
      if (!value || value === "all") next.delete(key)
      else next.set(key, value)
    }
    router.replace(next.size ? `${pathname}?${next}` : pathname, {
      scroll: false,
    })
  }

  function update(key: string, value: string) {
    clearTimeout(timer.current)
    replace({ q: search.trim(), [key]: value })
  }

  function setSearch(value: string) {
    setSearchState({ query, value })
    clearTimeout(timer.current)
    timer.current = setTimeout(() => replace({ q: value.trim() }), 300)
  }

  function reset() {
    clearTimeout(timer.current)
    setSearchState({ query, value: "" })
    router.replace(pathname, { scroll: false })
  }

  return { params, search, setSearch, update, reset }
}
