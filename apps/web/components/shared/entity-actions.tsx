import { SaveButton } from "@/components/shared/save-button"
import { ShareButton } from "@/components/shared/share-button"
import type { SavedPlace } from "@/lib/saved-places"

export function EntityActions({ place }: { readonly place: SavedPlace }) {
  return (
    <div className="flex gap-2 *:flex-1 sm:*:flex-none">
      <SaveButton place={place} />
      <ShareButton title={place.title} path={place.href} />
    </div>
  )
}
