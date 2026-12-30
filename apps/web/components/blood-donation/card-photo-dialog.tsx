"use client"

import { useState } from "react"
import { Minus, Plus } from "lucide-react"
import Cropper from "react-easy-crop"

import type { OpenPhoto } from "@/lib/donor-card/photo"
import type { CardArea } from "@/types/donor-card.type"
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@arogdisha/ui/components/ui/dialog"

const [MIN_ZOOM, MAX_ZOOM, ZOOM_STEP] = [1, 5, 0.25]

/** Move the photo with a finger, pinch to zoom, as in other photo apps. */
export function CardPhotoDialog({
  photo,
  start,
  onDone,
  onCancel,
}: {
  readonly photo: OpenPhoto
  /** The part chosen last time, when the same photo is opened again. */
  readonly start: CardArea | undefined
  readonly onDone: (area: CardArea) => void
  readonly onCancel: () => void
}) {
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(MIN_ZOOM)
  const [area, setArea] = useState<CardArea | null>(null)

  const zoomBy = (step: number) =>
    setZoom((now) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, now + step)))

  return (
    <Dialog open onOpenChange={(open) => (open ? undefined : onCancel())}>
      <DialogContent showCloseButton={false} className="sm:max-w-md">
        <div>
          <DialogTitle className="text-xl font-bold text-primary">
            ছবি ঠিক করুন
          </DialogTitle>
          <DialogDescription className="text-base">
            ছবি টেনে সরান। দুই আঙুলে বা মাউসের চাকা ঘুরিয়ে বড় করুন।
          </DialogDescription>
        </div>
        <div className="relative h-[min(26rem,55dvh)] overflow-hidden rounded-lg bg-foreground">
          <Cropper
            image={photo.url}
            crop={crop}
            zoom={zoom}
            minZoom={MIN_ZOOM}
            maxZoom={MAX_ZOOM}
            aspect={4 / 5}
            initialCroppedAreaPixels={start}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={(_, pixels) => setArea(pixels)}
          />
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-11"
            aria-label="ছবি ছোট করুন"
            disabled={zoom <= MIN_ZOOM}
            onClick={() => zoomBy(-ZOOM_STEP)}
          >
            <Minus className="size-5" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-11"
            aria-label="ছবি বড় করুন"
            disabled={zoom >= MAX_ZOOM}
            onClick={() => zoomBy(ZOOM_STEP)}
          >
            <Plus className="size-5" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="lg"
            className="ml-auto"
            onClick={onCancel}
          >
            বাতিল
          </Button>
          <Button
            type="button"
            variant="action"
            size="lg"
            disabled={!area}
            onClick={() => area && onDone(area)}
          >
            ছবি বসান
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
