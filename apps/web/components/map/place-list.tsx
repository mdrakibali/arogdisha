import { FacilityIcon } from "@/components/map/facility-icon"
import { distanceLabel, type MapPlace } from "@/lib/nearby"

type PlaceListProps = {
  readonly rows: readonly (MapPlace & { readonly km: number | null })[]
  readonly onChoose: (slug: string) => void
}

/** A row to swipe on a phone, so the map stays in view. A grid on a computer. */
export function PlaceList({ rows, onChoose }: PlaceListProps) {
  if (!rows.length)
    return (
      <p className="px-4 pb-4 text-base lg:px-6 text-muted-foreground">
        এই নামে ম্যাপে কোনো জায়গা নেই।
      </p>
    )
  return (
    <ul className="flex snap-x gap-2 overflow-x-auto px-3 pb-3 [scrollbar-width:none] lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-6 lg:pb-5">
      {rows.map(({ facility, km }) => (
        <li key={facility.id} className="w-60 shrink-0 snap-start lg:w-auto">
          <button
            type="button"
            onClick={() => onChoose(facility.slug)}
            className="flex h-full w-full items-start gap-3 rounded-lg border border-border px-3 py-2.5 text-left transition-colors hover:border-action/40 hover:bg-muted focus-visible:bg-accent focus-visible:outline-none"
          >
            <FacilityIcon
              type={facility.facilityType}
              className="mt-0.5 size-5 shrink-0 text-action"
            />
            <span className="min-w-0">
              <span className="line-clamp-2 text-base leading-snug font-semibold text-foreground">
                {facility.name}
              </span>
              <span className="block text-sm text-muted-foreground">
                {facility.upazilaName}
                {km === null ? "" : `, সোজা পথে ${distanceLabel(km)}`}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}
