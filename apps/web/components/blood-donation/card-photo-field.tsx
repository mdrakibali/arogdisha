"use client"

import { useEffect, useRef, useState, type ChangeEvent } from "react"
import { Crop, ImagePlus, X } from "lucide-react"

import { CardPhotoDialog } from "@/components/blood-donation/card-photo-dialog"
import { useAccountPhoto } from "@/components/shared/account-provider"
import {
  openAccountPhoto,
  openPhotoFile,
  type OpenPhoto,
} from "@/lib/donor-card/photo"
import type { CardPhoto } from "@/types/donor-card.type"
import { Button } from "@arogdisha/ui/components/ui/button"

/** A photo from the phone or the Google account. It is never uploaded. */
export function CardPhotoField({
  photo,
  onChange,
}: {
  readonly photo: CardPhoto | null
  readonly onChange: (photo: CardPhoto | null) => void
}) {
  const accountPhoto = useAccountPhoto()
  const picker = useRef<HTMLInputElement>(null)
  /** The photo on the card, and the one in the crop window. */
  const [kept, setKept] = useState<OpenPhoto | null>(null)
  const [cropping, setCropping] = useState<OpenPhoto | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (kept) return () => URL.revokeObjectURL(kept.url)
  }, [kept])

  async function start(open: () => Promise<OpenPhoto>) {
    setFailed(false)
    try {
      setCropping(await open())
    } catch {
      setFailed(true)
    }
  }

  function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (file) void start(() => openPhotoFile(file))
  }

  function cancel() {
    if (cropping && cropping !== kept) URL.revokeObjectURL(cropping.url)
    setCropping(null)
  }

  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-sm font-medium">আপনার ছবি (ঐচ্ছিক)</legend>
      <input
        ref={picker}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        aria-label="ছবির ফাইল"
        className="sr-only"
        tabIndex={-1}
        onChange={choose}
      />
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="gap-2"
          onClick={() => picker.current?.click()}
        >
          <ImagePlus className="size-5" aria-hidden="true" />
          {photo ? "অন্য ছবি দিন" : "ছবি দিন"}
        </Button>
        {accountPhoto && !photo ? (
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => start(() => openAccountPhoto(accountPhoto))}
          >
            Google-এর ছবি দিন
          </Button>
        ) : null}
        {photo && kept ? (
          <>
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="gap-2"
              onClick={() => setCropping(kept)}
            >
              <Crop className="size-5" aria-hidden="true" />
              ছবি ঠিক করুন
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="lg"
              className="gap-2"
              onClick={() => {
                setKept(null)
                onChange(null)
              }}
            >
              <X className="size-5" aria-hidden="true" />
              ছবি সরান
            </Button>
          </>
        ) : null}
      </div>
      {failed ? (
        <p role="alert" className="text-sm text-destructive">
          ছবিটি খোলা যায়নি। JPG বা PNG ছবি দিয়ে আবার চেষ্টা করুন।
        </p>
      ) : (
        <p className="text-sm text-muted-foreground">
          ছবি আপনার ফোনেই থাকে, আমাদের কাছে জমা হয় না।
        </p>
      )}
      {cropping ? (
        <CardPhotoDialog
          photo={cropping}
          start={cropping === kept ? photo?.area : undefined}
          onCancel={cancel}
          onDone={(area) => {
            onChange({ source: cropping.source, area })
            setKept(cropping)
            setCropping(null)
          }}
        />
      ) : null}
    </fieldset>
  )
}
