"use client"

import { useState } from "react"
import { LocateFixed } from "lucide-react"
import { matchesSearch, straightLineKm, type GeoPoint } from "@arogdisha/utils"

import { PlaceList } from "@/components/map/place-list"
import type { MapPlace } from "@/lib/nearby"
import { requestLocation } from "@/lib/user-location"
import { Button } from "@arogdisha/ui/components/ui/button"
import { SearchInput } from "@arogdisha/ui/components/common/search-input"

/** Lies on the map: a search box, and the places with the nearest first. */
export function PlaceFinder({
  places,
  from,
  locating,
  notice,
  onChoose,
}: {
  readonly places: readonly MapPlace[]
  readonly from: GeoPoint | null
  readonly locating: boolean
  readonly notice: string | null
  readonly onChoose: (slug: string) => void
}) {
  const [text, setText] = useState("")
  const rows = places
    .filter(({ facility }) =>
      matchesSearch(`${facility.name} ${facility.upazilaName}`, text),
    )
    .map((place) => ({
      ...place,
      km: from ? straightLineKm(from, place.point) : null,
    }))
    .sort((a, b) => (a.km ?? 0) - (b.km ?? 0))

  return (
    <>
      <div className="space-y-2.5 p-3 lg:sticky lg:top-0 lg:z-10 lg:bg-background lg:p-4 lg:pb-3">
        <h1 className="text-xl font-bold text-primary">কোথায় যাবেন?</h1>
        {notice ? (
          <p role="status" className="text-base text-destructive">
            {notice}
          </p>
        ) : null}
        <div className="flex gap-2">
          <SearchInput
            value={text}
            onValueChange={setText}
            aria-label="জায়গার নাম লিখে খুঁজুন"
            placeholder="হাসপাতাল বা ক্লিনিকের নাম"
            className="flex-1"
            inputClassName="h-11"
          />
          {from ? null : (
            <Button
              type="button"
              variant="outline"
              size="icon"
              disabled={locating}
              aria-label="আমার লোকেশন থেকে দূরত্ব দেখান"
              title="আমার লোকেশন থেকে দূরত্ব দেখান"
              onClick={() => void requestLocation()}
              className="text-action"
            >
              <LocateFixed className="size-5" aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>
      <PlaceList rows={rows} onChoose={onChoose} />
    </>
  )
}
