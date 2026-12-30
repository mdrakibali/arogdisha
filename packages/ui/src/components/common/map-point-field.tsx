"use client"

import { lazy, Suspense, useEffect, useState } from "react"
import { LocateFixed, MapPin, MapPinned } from "lucide-react"
import {
  geoPointFromMapsUrl,
  mapsUrlOfPoint,
  type GeoPoint,
} from "@arogdisha/utils"

import { buildFieldDescribedBy, resolveFieldError } from "../../lib/form-data"
import {
  isInDistrict,
  searchPlaces,
  type FoundPlace,
} from "../../lib/place-search"
import { Button } from "../ui/button"
import { Field, FieldDescription, FieldError, FieldLabel } from "../ui/field"
import { SearchInput } from "./search-input"

// The map library is large, so it comes only when the map is opened.
const MapPointMap = lazy(() => import("./map-point-map"))

const TYPING_PAUSE_MS = 350
const FEWEST_LETTERS = 3

type Found = { text: string; places: readonly FoundPlace[] | "failed" }

function usePlaceSearch(text: string) {
  const [found, setFound] = useState<Found | null>(null)
  const wanted = text.trim()
  useEffect(() => {
    if (wanted.length < FEWEST_LETTERS) return
    const stop = new AbortController()
    const timer = setTimeout(() => {
      searchPlaces(wanted, stop.signal).then(
        (places) => setFound({ text: wanted, places }),
        () => {
          if (!stop.signal.aborted) setFound({ text: wanted, places: "failed" })
        },
      )
    }, TYPING_PAUSE_MS)
    return () => {
      clearTimeout(timer)
      stop.abort()
    }
  }, [wanted])
  if (wanted.length < FEWEST_LETTERS) return null
  return found?.text === wanted ? found.places : "searching"
}

export type MapPointFieldProps = {
  readonly id?: string
  readonly name: string
  readonly label: string
  /** A stored map link. One without coordinates shows no pin but is kept. */
  readonly defaultValue?: string
  readonly required?: boolean
  readonly error?: string | string[]
  readonly hint?: string
}

/**
 * Finds the map point of a place without asking for coordinates: by its name,
 * by a tap on the map, or from the phone of someone who is standing there.
 */
export function MapPointField({
  id,
  name,
  label,
  defaultValue = "",
  required,
  error,
  hint,
}: MapPointFieldProps) {
  const [value, setValue] = useState(defaultValue)
  const point = geoPointFromMapsUrl(value)
  const [open, setOpen] = useState(point !== null)
  const [text, setText] = useState("")
  const [here, setHere] = useState<"idle" | "asking" | "failed">("idle")
  const [mapFailed, setMapFailed] = useState(false)
  const places = usePlaceSearch(text)
  const resolvedError = resolveFieldError(error)
  const inputId = id ?? name
  const { errorId, hintId, describedBy } = buildFieldDescribedBy({
    inputId,
    resolvedError,
    hint,
  })

  function choose(next: GeoPoint) {
    setValue(mapsUrlOfPoint(next))
    setOpen(true)
  }

  function useMyPlace() {
    if (!("geolocation" in navigator)) return setHere("failed")
    setHere("asking")
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setHere("idle")
        choose({ latitude: coords.latitude, longitude: coords.longitude })
      },
      () => setHere("failed"),
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 60_000 },
    )
  }

  return (
    <Field data-invalid={resolvedError ? "true" : undefined}>
      <FieldLabel htmlFor={inputId}>
        <span>{label}</span>
        {required ? (
          <span className="text-destructive" aria-hidden="true">
            *
          </span>
        ) : null}
      </FieldLabel>
      <input type="hidden" name={name} value={value} />
      <div className="space-y-3">
        <SearchInput
          id={inputId}
          value={text}
          onValueChange={setText}
          autoComplete="off"
          placeholder="জায়গার নাম লিখুন, যেমন: পপুলার হাসপাতাল"
          aria-describedby={describedBy}
          aria-invalid={resolvedError ? true : undefined}
          // Enter here must not send the whole form.
          onKeyDown={(event) => {
            if (event.key === "Enter") event.preventDefault()
          }}
        />
        {places ? (
          <div
            aria-live="polite"
            className="overflow-hidden rounded-xl border border-border bg-background"
          >
            {typeof places === "string" || !places.length ? (
              <p className="px-4 py-3 text-base text-muted-foreground">
                {places === "searching"
                  ? "খোঁজা হচ্ছে"
                  : places === "failed"
                    ? "এখন খোঁজা যাচ্ছে না। নিচে ম্যাপ খুলে জায়গায় চাপুন।"
                    : "এই নামে পাওয়া যায়নি। কাছের বাজার বা রাস্তার নাম লিখুন, তারপর ম্যাপে ঠিক জায়গায় চাপুন।"}
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {places.map((place) => (
                  <li key={place.id}>
                    <button
                      type="button"
                      onClick={() => {
                        choose(place.point)
                        setText("")
                      }}
                      className="flex min-h-12 w-full cursor-pointer items-start gap-3 px-4 py-2.5 text-left transition-colors outline-none hover:bg-muted focus-visible:bg-accent"
                    >
                      <MapPin
                        className="mt-0.5 size-5 shrink-0 text-action"
                        aria-hidden="true"
                      />
                      <span className="min-w-0">
                        <span className="block text-base leading-snug font-medium text-foreground">
                          {place.name}
                        </span>
                        {place.detail ? (
                          <span className="block text-sm text-muted-foreground">
                            {place.detail}
                          </span>
                        ) : null}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : null}
        <div className="flex flex-wrap gap-2">
          {open ? null : (
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => setOpen(true)}
              className="gap-2 text-primary"
            >
              <MapPinned className="size-5" aria-hidden="true" />
              ম্যাপ থেকে বেছে নিন
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={here === "asking"}
            onClick={useMyPlace}
            className="gap-2 text-primary"
          >
            <LocateFixed className="size-5" aria-hidden="true" />
            {here === "asking" ? "লোকেশন খোঁজা হচ্ছে" : "আমি এখন এখানেই আছি"}
          </Button>
          {point ? (
            <Button
              type="button"
              variant="ghost"
              size="lg"
              onClick={() => setValue("")}
              className="text-muted-foreground"
            >
              পিন মুছুন
            </Button>
          ) : null}
        </div>
        {open && !mapFailed ? (
          <Suspense
            fallback={
              <p className="flex h-72 items-center justify-center rounded-xl border border-border bg-muted text-base text-muted-foreground sm:h-80">
                ম্যাপ আসছে
              </p>
            }
          >
            <MapPointMap
              point={point}
              onChange={choose}
              onFailed={() => setMapFailed(true)}
            />
          </Suspense>
        ) : null}
        <p aria-live="polite" className="text-sm text-muted-foreground">
          {mapFailed
            ? "ম্যাপ খোলা যায়নি। নাম লিখে খুঁজুন।"
            : here === "failed"
              ? "লোকেশন পাওয়া যায়নি। নাম লিখে খুঁজুন বা ম্যাপে চাপুন।"
              : point && !isInDistrict(point)
                ? "পিনটা ঠাকুরগাঁও জেলার বাইরে বসেছে। ঠিক আছে কি না দেখুন।"
                : point
                  ? "পিন বসেছে। একটু সরাতে হলে পিন টেনে নিন বা ঠিক জায়গায় চাপুন।"
                  : open
                    ? "ম্যাপে ঠিক জায়গায় চাপলে পিন বসবে।"
                    : "নাম লিখে খুঁজে চাপ দিলেই ম্যাপে বসে যাবে। না পেলে খালি রাখুন, পরেও বসানো যাবে।"}
        </p>
      </div>
      {hint && !resolvedError ? (
        <FieldDescription id={hintId}>{hint}</FieldDescription>
      ) : null}
      {resolvedError ? (
        <FieldError id={errorId} aria-live="polite">
          {resolvedError}
        </FieldError>
      ) : null}
    </Field>
  )
}
