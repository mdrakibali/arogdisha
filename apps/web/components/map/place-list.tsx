import { FacilityIcon } from "@/components/map/facility-icon"
import { distanceLabel, type MapPlace } from "@/lib/nearby"

type PlaceListProps = {
  readonly id: string
  readonly rows: readonly (MapPlace & { readonly km: number | null })[]
  readonly onChoose: (slug: string) => void
}

export function PlaceList({ id, rows, onChoose }: PlaceListProps) {
  if (!rows.length)
    return (
      <p id={id} role="status" className="px-2 py-3 text-muted-foreground">
        এই নামে ম্যাপে কোনো জায়গা নেই।
      </p>
    )
  return (
    <ul
      id={id}
      className="-mx-2 max-h-[min(18rem,40dvh)] divide-y divide-border overflow-y-auto overscroll-contain"
    >
      {rows.map(({ facility, km }) => (
        <li key={facility.id}>
          <button
            type="button"
            onClick={() => onChoose(facility.slug)}
            className="flex w-full cursor-pointer items-start gap-3 px-3 py-2.5 text-left transition-colors hover:bg-muted focus-visible:bg-accent focus-visible:outline-none"
          >
            <FacilityIcon
              type={facility.facilityType}
              className="mt-0.5 size-5 shrink-0 text-action"
            />
            <span className="min-w-0">
              <span className="block text-base leading-snug font-semibold text-foreground">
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
