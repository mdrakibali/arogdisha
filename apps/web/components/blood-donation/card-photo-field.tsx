"use client"

import { useEffect, useRef, useState, type ChangeEvent } from "react"
import { Crop, ImagePlus, Scissors, X } from "lucide-react"

import { CardPhotoDialog } from "@/components/blood-donation/card-photo-dialog"
import { useAccountPhoto } from "@/components/shared/account-provider"
import { trimPerson } from "@/lib/donor-card/person"
import {
  openAccountPhoto,
  openPhotoFile,
  type OpenPhoto,
} from "@/lib/donor-card/photo"
import type { CardArea, CardPhoto } from "@/types/donor-card.type"
import { Button } from "@arogdisha/ui/components/ui/button"

const CUTTING = "ছবির পেছনের অংশ কাটা হচ্ছে, একটু অপেক্ষা করুন।"

/**
 * A photo from the phone or the Google account. Our server cuts the background
 * and keeps nothing; until then, or without it, the whole photo is used.
 */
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
  const [cutting, setCutting] = useState(false)
  const [uncut, setUncut] = useState(false)
  /** Counts the choices, so a slow cut never lands on a newer photo. */
  const turn = useRef(0)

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

  /** Shows the photo at once, then the person alone when the cut is ready. */
  async function place(from: OpenPhoto, area: CardArea, keepGround: boolean) {
    const mine = ++turn.current
    setUncut(keepGround)
    setKept(from)
    setCropping(null)
    onChange({ source: from.source, area, person: null })
    setCutting(!keepGround)
    if (keepGround) return
    const cut = await from.cut
    const person =
      cut && (await trimPerson(cut, from.source, area).catch(() => null))
    if (mine !== turn.current) return
    setCutting(false)
    if (person) onChange({ source: from.source, area, person })
    else setUncut(true)
  }

  function remove() {
    turn.current++
    setCutting(false)
    setKept(null)
    onChange(null)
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
              variant="outline"
              size="lg"
              className="gap-2"
              disabled={cutting}
              onClick={() => place(kept, photo.area, !uncut)}
            >
              <Scissors className="size-5" aria-hidden="true" />
              {uncut ? "পেছনের অংশ কাটুন" : "পেছনের অংশ রাখুন"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="lg"
              className="gap-2"
              onClick={remove}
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
        <p role="status" className="text-sm text-muted-foreground">
          {cutting
            ? CUTTING
            : "পেছনের অংশ কাটতে ছবিটি একবার আমাদের সার্ভারে যায়, কিন্তু জমা থাকে না।"}
        </p>
      )}
      {cropping ? (
        <CardPhotoDialog
          photo={cropping}
          start={cropping === kept ? photo?.area : undefined}
          onCancel={cancel}
          onDone={(area) => void place(cropping, area, false)}
        />
      ) : null}
    </fieldset>
  )
}
