"use client"

import { lazy, Suspense, useState } from "react"
import { MapPinned } from "lucide-react"
import { geoPointFromMapsUrl } from "@arogdisha/utils"

import { Button } from "@arogdisha/ui/components/ui/button"

const MapPointMap = lazy(
  () => import("@arogdisha/ui/components/common/map-point-map"),
)

/** Shows a proposed map point on our own map, once the reviewer asks for it. */
export function MapPointPreview({ url }: { readonly url: string }) {
  const [open, setOpen] = useState(false)
  const [failed, setFailed] = useState(false)
  // Kept, so the map does not move when the page draws again.
  const [point] = useState(() => geoPointFromMapsUrl(url))
  if (failed) return <span>ম্যাপ খোলা যায়নি। ইন্টারনেট দেখে পেজটি আবার খুলুন।</span>
  if (!open)
    return (
      <Button
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        className="gap-2 text-primary"
      >
        <MapPinned className="size-4" aria-hidden="true" />
        ম্যাপে দেখুন
      </Button>
    )
  return (
    <Suspense fallback={<span>ম্যাপ আসছে</span>}>
      <MapPointMap point={point} onFailed={() => setFailed(true)} />
    </Suspense>
  )
}
