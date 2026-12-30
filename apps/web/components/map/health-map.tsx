"use client"

import { lazy, Suspense, useCallback, useMemo, useRef, useState } from "react"
import type { PublicFacilityListItem } from "@arogdisha/contracts"
import { geoPointOf, straightLineKm, type GeoPoint } from "@arogdisha/utils"

import { mapPins } from "@/components/map/map-pins"
import { PlaceFinder } from "@/components/map/place-finder"
import { TripBanner } from "@/components/map/trip-banner"
import { TripPanel } from "@/components/map/trip-panel"
import { EmptyState } from "@/components/shared/empty-state"
import {
  FacilityTypeChips,
  facilityTypeOf,
} from "@/components/shared/facility-type-chips"
import { LinkButton } from "@/components/shared/link-button"
import { useTrip } from "@/hooks/use-trip"
import type { MapPlace } from "@/lib/nearby"
import { Skeleton } from "@arogdisha/ui/components/ui/skeleton"

// The map library is large, so only this page loads it, and only in a browser.
const MapCanvas = lazy(() => import("@/components/map/map-canvas"))

/** Farther away than this, the map stays on the town instead of the visitor. */
const NEAR_KM = 60

/** The visitor with the three nearest places. Nothing when all are far away. */
function nearestView(from: GeoPoint, places: readonly MapPlace[]) {
  const near = places
    .map(({ point }) => ({ point, km: straightLineKm(from, point) }))
    .filter(({ km }) => km < NEAR_KM)
    .sort((a, b) => a.km - b.km)
    .slice(0, 3)
  return near.length ? [from, ...near.map(({ point }) => point)] : []
}

export function HealthMap({
  facilities,
  initialSlug,
  initialType,
}: {
  readonly facilities: readonly PublicFacilityListItem[]
  readonly initialSlug: string | null
  readonly initialType: string | undefined
}) {
  const places = useMemo(
    () =>
      facilities.flatMap((facility) => {
        const point = geoPointOf(facility)
        return point ? [{ facility, point }] : []
      }),
    [facilities],
  )
  const [selectedSlug, setSelectedSlug] = useState(initialSlug)
  const [type, setType] = useState(facilityTypeOf(initialType))
  const [failed, setFailed] = useState(false)
  const selected =
    places.find(({ facility }) => facility.slug === selectedSlug) ?? null
  // Chosen from a link, but nobody has added its map point yet.
  const unplaced = selected
    ? null
    : facilities.find(({ slug }) => slug === selectedSlug)
  const trip = useTrip(selected?.point ?? null)
  const { clear, travelling, progress, point, route } = trip

  const shownPlaces = useMemo(
    () =>
      places.filter(
        ({ facility }) => type === "all" || facility.facilityType === type,
      ),
    [places, type],
  )
  const pins = useMemo(
    () =>
      mapPins({
        places:
          selected && route
            ? [selected]
            : places.filter(
                ({ facility }) =>
                  type === "all" ||
                  facility.facilityType === type ||
                  facility.slug === selected?.facility.slug,
              ),
        selectedSlug: selected?.facility.slug ?? null,
        traveller: point,
        onChoose: (slug) => {
          clear()
          setSelectedSlug(slug)
        },
      }),
    [places, selected, route, type, point, clear],
  )

  const follow = useMemo(
    () =>
      travelling && progress && point
        ? { point, bearing: progress.bearing }
        : null,
    [travelling, progress, point],
  )

  const focus = useMemo(
    () =>
      selected ? [selected.point] : point ? nearestView(point, places) : [],
    [selected, point, places],
  )
  const card = useRef<HTMLElement>(null)
  const coveredBelow = useCallback(() => card.current?.offsetHeight ?? 0, [])

  if (failed)
    return (
      <div className="py-6">
        <EmptyState
          title="ম্যাপ খোলা যায়নি"
          description="ইন্টারনেট দুর্বল হতে পারে। তালিকায় দূরত্ব আর ফোন নম্বর পাবেন।"
        >
          <LinkButton href="/nearby" variant="action" size="lg">
            তালিকা দেখুন
          </LinkButton>
        </EmptyState>
      </div>
    )

  const choose = (slug: string) => {
    clear()
    setSelectedSlug(slug)
  }

  return (
    <div className="flex h-[calc(100dvh-7.5rem)] min-h-[34rem] flex-col overflow-hidden bg-background sm:h-[calc(100dvh-8.5rem)] sm:rounded-xl sm:border sm:border-border">
      {travelling ? (
        <TripBanner trip={trip} />
      ) : (
        <div className="shrink-0 overflow-x-auto border-b border-border px-3 py-2 [scrollbar-width:none]">
          <FacilityTypeChips
            value={type}
            onChange={(value) => {
              clear()
              setSelectedSlug(null)
              setType(value)
            }}
            className="w-max"
          />
        </div>
      )}
      <div className="relative isolate min-h-0 flex-1 bg-muted">
        <Suspense
          fallback={
            <div role="status" className="h-full">
              <span className="sr-only">ম্যাপ আসছে</span>
              <Skeleton className="h-full rounded-none bg-accent" />
            </div>
          }
        >
          <MapCanvas
            pins={pins}
            route={route}
            follow={follow}
            focus={focus}
            coveredBelow={coveredBelow}
            onFailed={() => setFailed(true)}
          />
        </Suspense>
        <aside
          ref={card}
          aria-label="যাওয়ার জায়গা"
          className="absolute inset-x-3 bottom-3 z-10 mx-auto max-h-[75%] max-w-md overflow-y-auto rounded-2xl border border-border bg-background shadow-[0_6px_28px_rgb(23_43_35/0.2)]"
        >
          {selected ? (
            <TripPanel
              place={selected.facility}
              trip={trip}
              onClose={() => {
                clear()
                setSelectedSlug(null)
              }}
            />
          ) : (
            <PlaceFinder
              places={shownPlaces}
              from={point}
              locating={trip.location.status === "asking"}
              notice={
                unplaced ? `${unplaced.name} ম্যাপে এখনো বসানো হয়নি।` : null
              }
              onChoose={choose}
            />
          )}
        </aside>
      </div>
    </div>
  )
}
