"use client"

import { Bookmark } from "lucide-react"
import { cn } from "cn"

import { useSavedPlaces } from "@/hooks/use-saved-places"
import { toggleSavedPlace, type SavedPlace } from "@/lib/saved-places"
import { Button } from "@arogdisha/ui/components/ui/button"

export function SaveButton({ place }: { readonly place: SavedPlace }) {
  const saved = useSavedPlaces().some((item) => item.href === place.href)
  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      aria-pressed={saved}
      onClick={() => toggleSavedPlace(place)}
      className="min-h-11 gap-2 rounded-lg bg-background text-primary"
    >
      <Bookmark
        className={cn("size-4", saved && "fill-current text-action")}
        aria-hidden="true"
      />
      {saved ? "সেভ করা আছে" : "সেভ করুন"}
    </Button>
  )
}
