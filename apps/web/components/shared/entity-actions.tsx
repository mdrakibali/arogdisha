import type { SavedItemInput } from "@arogdisha/contracts"

import { SaveButton } from "@/components/shared/save-button"
import { ShareButton } from "@/components/shared/share-button"

type EntityActionsProps = {
  readonly item: SavedItemInput
  readonly title: string
  readonly path: string
}

export function EntityActions({ item, title, path }: EntityActionsProps) {
  return (
    <div className="flex gap-2 *:flex-1 sm:*:flex-none">
      <SaveButton item={item} path={path} />
      <ShareButton title={title} path={path} />
    </div>
  )
}
