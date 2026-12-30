import type { GeoPoint } from "@arogdisha/utils"
import { cn } from "cn"

import { FacilityIcon } from "@/components/map/facility-icon"
import type { MapPin } from "@/components/map/map-canvas"
import type { MapPlace } from "@/lib/nearby"

/** One pin for each place, and a dot where the person stands. */
export function mapPins({
  places,
  selectedSlug,
  traveller,
  onChoose,
}: {
  readonly places: readonly MapPlace[]
  readonly selectedSlug: string | null
  readonly traveller: GeoPoint | null
  readonly onChoose: (slug: string) => void
}): MapPin[] {
  const pins: MapPin[] = places.map(({ facility, point }) => {
    const active = facility.slug === selectedSlug
    return {
      id: facility.id,
      front: active,
      point,
      content: (
        <button
          type="button"
          aria-label={facility.name}
          aria-pressed={active}
          onClick={() => onChoose(facility.slug)}
          className="flex size-11 cursor-pointer items-end justify-center focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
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
  if (traveller)
    pins.push({
      id: "traveller",
      front: true,
      point: traveller,
      anchor: "center",
      content: (
        <span
          role="img"
          aria-label="আপনি এখানে"
          className="block size-6 rounded-full border-4 border-background bg-info shadow-md ring-8 ring-info/20"
        />
      ),
    })
  return pins
}
