"use client"

import { lazy, Suspense, useState } from "react"
import { LocateFixed, MapPinned, X } from "lucide-react"
import {
  geoPointFromMapsUrl,
  mapsUrlOfPoint,
  type GeoPoint,
} from "@arogdisha/utils"

import { buildFieldDescribedBy, resolveFieldError } from "../../lib/form-data"
import { usePlaceSearch } from "../../hooks/use-place-search"
import { isInDistrict } from "../../lib/place-search"
import { Button } from "../ui/button"
import { Field, FieldDescription, FieldError, FieldLabel } from "../ui/field"
import { Skeleton } from "../ui/skeleton"
import { PlaceResults } from "./place-results"
import { SearchInput } from "./search-input"

// The map library is large, so it comes only when the map is opened.
const MapPointMap = lazy(() => import("./map-point-map"))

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
  const { places, retry } = usePlaceSearch(text)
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
          <PlaceResults
            places={places}
            onRetry={retry}
            onChoose={(place) => {
              choose(place.point)
              setText("")
            }}
          />
        ) : null}
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="lg"
            aria-expanded={open}
            onClick={() => {
              setMapFailed(false)
              setOpen(!open)
            }}
            className="gap-2 text-primary"
          >
            {open ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <MapPinned className="size-5" aria-hidden="true" />
            )}
            {open
              ? "ম্যাপ বন্ধ করুন"
              : point
                ? "ম্যাপে দেখুন"
                : "ম্যাপ থেকে বেছে নিন"}
          </Button>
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
        {open ? (
          <Suspense
            fallback={
              <div role="status">
                <span className="sr-only">ম্যাপ আসছে</span>
                <Skeleton className="h-72 rounded-xl bg-accent motion-reduce:animate-none sm:h-80" />
              </div>
            }
          >
            <MapPointMap
              point={point}
              onChange={choose}
              onFailed={() => {
                setMapFailed(true)
                setOpen(false)
              }}
            />
          </Suspense>
        ) : null}
        <p aria-live="polite" className="text-sm text-muted-foreground">
          {mapFailed
            ? "ম্যাপ খোলা যায়নি। আবার চেষ্টা করুন বা নাম লিখে খুঁজুন।"
            : here === "failed"
              ? "লোকেশন পাওয়া যায়নি। নাম লিখে খুঁজুন বা ম্যাপে চাপুন।"
              : point && !isInDistrict(point)
                ? "পিনটা ঠাকুরগাঁও জেলার বাইরে বসেছে। ঠিক আছে কি না দেখুন।"
                : point && !open
                  ? "জায়গা ঠিক করা আছে।"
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
