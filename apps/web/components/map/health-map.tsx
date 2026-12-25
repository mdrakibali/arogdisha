"use client"

import { lazy, Suspense, useMemo, useState } from "react"
import type { PublicFacilityListItem } from "@arogdisha/contracts"
import { geoPointOf } from "@arogdisha/utils"
import { cn } from "cn"
import { LocateFixed } from "lucide-react"

import { FacilityIcon } from "@/components/map/facility-icon"
import type { MapPin } from "@/components/map/map-canvas"
import { PlaceList } from "@/components/map/place-list"
import { TripBanner } from "@/components/map/trip-banner"
import { TripPanel } from "@/components/map/trip-panel"
import { EmptyState } from "@/components/shared/empty-state"
import {
  FacilityTypeChips,
  type FacilityTypeFilter,
} from "@/components/shared/facility-type-chips"
import { LinkButton } from "@/components/shared/link-button"
import { useTrip } from "@/hooks/use-trip"
import { requestLocation } from "@/lib/user-location"
import { Button } from "@arogdisha/ui/components/ui/button"

// The map library is large, so only this page loads it, and only in a browser.
const MapCanvas = lazy(() => import("@/components/map/map-canvas"))

export function HealthMap({
  facilities,
  initialSlug,
}: {
  readonly facilities: readonly PublicFacilityListItem[]
  readonly initialSlug: string | null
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
  const [type, setType] = useState<FacilityTypeFilter>("all")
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
  const pins = useMemo<MapPin[]>(() => {
    const shown = places.filter(({ facility }) =>
      selected && route
        ? facility.slug === selected.facility.slug
        : type === "all" ||
          facility.facilityType === type ||
          facility.slug === selected?.facility.slug,
    )
    const items: MapPin[] = shown.map(({ facility, point: at }) => {
      const active = facility.slug === selected?.facility.slug
      return {
        id: facility.id,
        front: active,
        point: at,
        content: (
          <button
            type="button"
            aria-label={facility.name}
            aria-pressed={active}
            onClick={() => {
              clear()
              setSelectedSlug(facility.slug)
            }}
            className="flex size-11 cursor-pointer items-end justify-center focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
          >
            <span
              className={cn(
                "flex rotate-45 items-center justify-center rounded-full rounded-br-none border-2 border-background shadow-md transition-[width,height]",
                active
                  ? "size-11 bg-destructive text-background"
                  : "size-9 bg-primary text-primary-foreground",
              )}
            >
              <FacilityIcon
                type={facility.facilityType}
                className="size-5 -rotate-45"
              />
            </span>
          </button>
        ),
      }
    })
    if (point)
      items.push({
        id: "traveller",
        front: true,
        point,
        anchor: "center",
        content: (
          <span
            role="img"
            aria-label="আপনি এখানে"
            className="block size-6 rounded-full border-4 border-background bg-info shadow-md ring-8 ring-info/20"
          />
        ),
      })
    return items
  }, [places, selected, route, type, point, clear])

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
          illustration="spot-location"
          title="মানচিত্র খোলা যায়নি"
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
    <div className="relative h-[calc(100dvh-13rem)] min-h-[30rem] overflow-hidden rounded-2xl border border-border bg-muted lg:grid lg:h-[min(40rem,calc(100dvh-14rem))] lg:grid-cols-[21rem_1fr]">
      <aside
        aria-label="যাওয়ার জায়গা"
        className="absolute inset-x-0 bottom-0 z-10 max-h-[70%] overflow-y-auto rounded-t-3xl border-t border-border bg-background shadow-lg lg:static lg:max-h-none lg:rounded-none lg:border-t-0 lg:border-r lg:shadow-none"
      >
        <div className="p-4">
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
            <div className="flex items-center justify-between gap-3 lg:flex-col lg:items-stretch">
              <p className="text-base text-foreground">
                {unplaced
                  ? `${unplaced.name} মানচিত্রে এখনো বসানো হয়নি।`
                  : "কোথায় যাবেন, বেছে নিন।"}
              </p>
              {point ? null : (
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  disabled={trip.location.status === "asking"}
                  onClick={() => void requestLocation()}
                  className="shrink-0 gap-2 text-primary"
                >
                  <LocateFixed className="size-5" aria-hidden="true" />
                  আমি কোথায়
                </Button>
              )}
            </div>
          )}
        </div>
        {selected ? null : (
          <div className="hidden border-t border-border lg:block">
            <PlaceList places={shownPlaces} from={point} onChoose={choose} />
          </div>
        )}
      </aside>

      <div className="relative h-full">
        <Suspense
          fallback={
            <p className="flex h-full items-center justify-center text-base text-muted-foreground">
              মানচিত্র আসছে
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
        {travelling ? (
          <TripBanner trip={trip} />
        ) : (
          <div className="absolute inset-x-0 top-0 z-10 overflow-x-auto p-3 [scrollbar-width:none]">
            <FacilityTypeChips
              value={type}
              onChange={(value) => {
                clear()
                setSelectedSlug(null)
                setType(value)
              }}
              className="w-max [&>button]:shadow-sm"
            />
          </div>
        )}
      </div>
    </div>
  )
}
