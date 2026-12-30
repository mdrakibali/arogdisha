"use client"

import { useEffect, useId, useRef, useState } from "react"
import { ChevronDown, ChevronUp, LocateFixed } from "lucide-react"
import {
  filterBySearch,
  straightLineKm,
  toBengaliNumber,
  type GeoPoint,
} from "@arogdisha/utils"

import { PlaceList } from "@/components/map/place-list"
import type { MapPlace } from "@/lib/nearby"
import { requestLocation } from "@/lib/user-location"
import { Button } from "@arogdisha/ui/components/ui/button"
import { SearchInput } from "@arogdisha/ui/components/common/search-input"

/** A small search card. The list opens upwards, so the field stays in place. */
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
  const listId = useId()
  const card = useRef<HTMLDivElement>(null)
  const [text, setText] = useState("")
  const [open, setOpen] = useState(false)
  const rows = filterBySearch(
    places,
    ({ facility }) => `${facility.name} ${facility.upazilaName}`,
    text,
  )
    .map((place) => ({
      ...place,
      km: from ? straightLineKm(from, place.point) : null,
    }))
    .sort((a, b) => (a.km ?? 0) - (b.km ?? 0))

  useEffect(() => {
    if (!open) return
    const closeOutside = (event: PointerEvent) => {
      if (!card.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", closeOutside)
    return () => document.removeEventListener("pointerdown", closeOutside)
  }, [open])

  return (
    <div
      ref={card}
      className="space-y-2 p-3"
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false)
      }}
    >
      <div className="flex items-center justify-between gap-3 pl-1">
        <h1 className="text-lg font-bold text-primary">কোথায় যাবেন?</h1>
        <Button
          type="button"
          variant="ghost"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          onClick={() => setOpen(!open)}
          className="min-h-11 gap-1 px-2 text-base text-action"
        >
          {open
            ? "তালিকা বন্ধ করুন"
            : `${toBengaliNumber(places.length)}টি জায়গা`}
          {open ? (
            <ChevronDown className="size-5" aria-hidden="true" />
          ) : (
            <ChevronUp className="size-5" aria-hidden="true" />
          )}
        </Button>
      </div>
      {notice ? (
        <p role="status" className="px-1 text-base text-destructive">
          {notice}
        </p>
      ) : null}
      {open ? <PlaceList id={listId} rows={rows} onChoose={onChoose} /> : null}
      <div className="flex gap-2">
        <SearchInput
          value={text}
          onValueChange={(value) => {
            setText(value)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          autoComplete="off"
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
            className="size-11 text-action"
          >
            <LocateFixed className="size-5" aria-hidden="true" />
          </Button>
        )}
      </div>
    </div>
  )
}
