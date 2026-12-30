"use client"

import { useId, useState } from "react"
import { Clock, MapPin } from "lucide-react"

import type { HospitalDepartmentItem } from "@arogdisha/contracts"
import { SearchInput } from "@arogdisha/ui/components/common/search-input"
import { filterBySearch } from "@arogdisha/utils"

/** Departments with where they sit and when they are open, filtered by name. */
export function DepartmentFinder({
  departments,
}: {
  departments: HospitalDepartmentItem[]
}) {
  const id = useId()
  const [query, setQuery] = useState("")
  const matches = filterBySearch(
    departments,
    (item) => `${item.name} ${item.floorOrBuilding ?? ""}`,
    query,
  )

  return (
    <div className="space-y-4">
      {departments.length > 6 ? (
        <div className="max-w-md">
          <label htmlFor={id} className="sr-only">
            বিভাগের নাম লিখুন
          </label>
          <SearchInput
            id={id}
            value={query}
            maxLength={80}
            onValueChange={setQuery}
            placeholder="বিভাগের নাম লিখুন, যেমন: শিশু"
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
