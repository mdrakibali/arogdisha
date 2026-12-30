"use client"

import { lazy, Suspense, useMemo, useState } from "react"
import type { PublicFacilityListItem } from "@arogdisha/contracts"
import { geoPointOf, straightLineKm } from "@arogdisha/utils"

import { mapPins } from "@/components/map/map-pins"
import { PlaceFinder } from "@/components/map/place-finder"
import { PlaceList } from "@/components/map/place-list"
import { TripBanner } from "@/components/map/trip-banner"
import { TripPanel } from "@/components/map/trip-panel"
import { EmptyState } from "@/components/shared/empty-state"
import {
  FacilityTypeChips,
  facilityTypeOf,
} from "@/components/shared/facility-type-chips"
import { LinkButton } from "@/components/shared/link-button"
import { useTrip } from "@/hooks/use-trip"

// The map library is large, so only this page loads it, and only in a browser.
const MapCanvas = lazy(() => import("@/components/map/map-canvas"))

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
    <div className="flex h-[calc(100dvh-7.5rem)] min-h-[34rem] flex-col-reverse overflow-hidden bg-background sm:h-[calc(100dvh-8.5rem)] sm:rounded-xl sm:border sm:border-border lg:flex-row">
      <aside
        aria-label="যাওয়ার জায়গা"
        className="max-h-[48%] shrink-0 overflow-y-auto border-t border-border lg:max-h-none lg:w-96 lg:border-t-0 lg:border-r"
      >
        {selected ? (
          <div className="p-4">
            <TripPanel
              place={selected.facility}
              trip={trip}
              onClose={() => {
                clear()
                setSelectedSlug(null)
              }}
            />
          </div>
        ) : null}
        {selected && !route ? (
          <div className="hidden border-t border-border lg:block">
            <h2 className="px-4 pt-4 pb-2 text-base font-bold text-primary">
              অন্য জায়গা
            </h2>
            <PlaceList
              rows={shownPlaces
                .filter(({ facility }) => facility.slug !== selectedSlug)
                .map((place) => ({
                  ...place,
                  km: point ? straightLineKm(point, place.point) : null,
                }))}
              onChoose={choose}
            />
          </div>
        ) : null}
        {selected ? null : (
          <PlaceFinder
            places={shownPlaces}
            from={point}
            locating={trip.location.status === "asking"}
            notice={unplaced ? `${unplaced.name} ম্যাপে এখনো বসানো হয়নি।` : null}
            onChoose={choose}
          />
        )}
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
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
        <div className="min-h-0 flex-1 bg-muted">
          <Suspense
            fallback={
              <p className="flex h-full items-center justify-center text-base text-muted-foreground">
                ম্যাপ আসছে
              </p>
            }
          >
            <MapCanvas
              pins={pins}
              route={route}
              follow={follow}
              focus={selected?.point ?? point}
              onFailed={() => setFailed(true)}
            />
          </Suspense>
        </div>
      </div>
    </div>
  )
}
