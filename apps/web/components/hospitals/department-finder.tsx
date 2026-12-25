"use client"

import { useId, useState } from "react"
import { Clock, MapPin, Search } from "lucide-react"

import type { HospitalDepartmentItem } from "@arogdisha/contracts"
import { Input } from "@arogdisha/ui/components/ui/input"

/** Departments with where they sit and when they are open, filtered by name. */
export function DepartmentFinder({
  departments,
}: {
  departments: HospitalDepartmentItem[]
}) {
  const id = useId()
  const [query, setQuery] = useState("")
  const term = query.trim().toLowerCase()
  const matches = departments.filter((item) =>
    `${item.name} ${item.floorOrBuilding ?? ""}`.toLowerCase().includes(term),
  )

  return (
    <div className="space-y-4">
      {departments.length > 6 ? (
        <div className="relative max-w-md">
          <label htmlFor={id} className="sr-only">
            বিভাগের নাম লিখুন
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id={id}
            type="search"
            value={query}
            maxLength={80}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="বিভাগের নাম লিখুন, যেমন: শিশু"
            className="h-12 rounded-xl bg-background pl-11 text-base"
          />
        </div>
      ) : null}
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {matches.map((item) => (
          <li
            key={item.id}
            className="space-y-1.5 rounded-xl border border-border bg-background p-4"
          >
            <p className="text-lg font-semibold text-primary">{item.name}</p>
            {item.floorOrBuilding ? (
              <p className="flex items-start gap-2 text-sm text-foreground sm:text-base">
                <MapPin
                  className="mt-1 size-4 shrink-0 text-action"
                  aria-hidden="true"
                />
                {item.floorOrBuilding}
              </p>
            ) : null}
            {item.opdHours ? (
              <p className="flex items-start gap-2 text-sm text-muted-foreground sm:text-base">
                <Clock
                  className="mt-1 size-4 shrink-0 text-action"
                  aria-hidden="true"
                />
                {item.opdHours}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
      <p role="status" className={matches.length ? "sr-only" : "text-base"}>
        {matches.length
          ? `${matches.length}টি বিভাগ দেখানো হচ্ছে`
          : "এই নামে কোনো বিভাগ পাওয়া যায়নি।"}
      </p>
    </div>
  )
}
