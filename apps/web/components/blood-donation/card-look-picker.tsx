"use client"

import { useEffect, useRef } from "react"
import { Check } from "lucide-react"
import { cn } from "cn"

import { CARD_PALETTES, CARD_TEMPLATES } from "@/constants/donor-card.constant"
import {
  loadCardParts,
  lookPalette,
  paintCard,
  type CardLook,
} from "@/lib/donor-card/draw"
import { withDemo } from "@/lib/donor-card/demo"
import type { CardPhoto, DonorCardDetails } from "@/types/donor-card.type"

const [SMALL_WIDTH, SMALL_HEIGHT] = [288, 360]
const REDRAW_MS = 200

/** The colours, and every design in small, already filled in. */
export function CardLookPicker({
  look,
  details,
  people,
  onChange,
}: {
  readonly look: CardLook
  readonly details: DonorCardDetails
  /** Stand in the small pictures until the donor gives a photo. */
  readonly people: readonly CardPhoto[]
  readonly onChange: (look: CardLook) => void
}) {
  const canvases = useRef(new Map<string, HTMLCanvasElement>())
  const { palette } = look

  useEffect(() => {
    let old = false
    const timer = window.setTimeout(async () => {
      const logo = await loadCardParts(details.name).catch(() => null)
      if (old || !logo) return
      for (const { id } of CARD_TEMPLATES) {
        const canvas = canvases.current.get(id)
        if (canvas)
          paintCard(
            canvas,
            { template: id, palette },
            withDemo(details, id, people),
            logo,
          )
        // Typing and scrolling go first on a slow phone.
        await new Promise((resolve) => window.setTimeout(resolve))
        if (old) return
      }
    }, REDRAW_MS)
    return () => {
      old = true
      window.clearTimeout(timer)
    }
  }, [details, palette, people])

  const shownPalette = lookPalette(look)
  return (
    <div className="min-w-0 space-y-5">
      <h2 className="text-xl font-bold text-primary sm:text-2xl">
        রং আর ডিজাইন বেছে নিন
      </h2>
      <div
        role="group"
        aria-label="রং বেছে নিন"
        className="flex flex-wrap gap-2"
      >
        {CARD_PALETTES.map(({ id, name, base }) => (
          <button
            key={id}
            type="button"
            title={name}
            aria-label={name}
            aria-pressed={shownPalette.id === id}
            onClick={() => onChange({ ...look, palette: id })}
            style={{ backgroundColor: base }}
            className={cn(
              "flex size-11 cursor-pointer items-center justify-center rounded-full ring-offset-2 ring-offset-background outline-none hover:ring-2 hover:ring-action/40 focus-visible:ring-3 focus-visible:ring-ring",
              shownPalette.id === id && "ring-3 ring-action",
            )}
          >
            {shownPalette.id === id ? (
              <Check
                className="size-5 text-primary-foreground"
                aria-hidden="true"
              />
            ) : null}
          </button>
        ))}
      </div>
      <div
        role="group"
        aria-label="ডিজাইন বেছে নিন"
        className="-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {CARD_TEMPLATES.map(({ id, name }) => (
          <button
            key={id}
            type="button"
            aria-pressed={look.template === id}
            onClick={() => onChange({ ...look, template: id })}
            className="group w-28 shrink-0 cursor-pointer snap-start space-y-1.5 rounded-xl text-center outline-none sm:w-auto"
          >
            <canvas
              ref={(canvas) => {
                if (canvas) canvases.current.set(id, canvas)
                else canvases.current.delete(id)
              }}
              width={SMALL_WIDTH}
              height={SMALL_HEIGHT}
              aria-hidden="true"
              className={cn(
                "aspect-[4/5] w-full rounded-lg border border-border bg-muted ring-offset-2 ring-offset-background transition-shadow group-hover:ring-2 group-hover:ring-action/40 group-focus-visible:ring-3 group-focus-visible:ring-ring",
                look.template === id && "ring-3 ring-action",
              )}
            />
            <span
              className={cn(
                "block text-sm font-medium",
                look.template === id ? "text-action" : "text-foreground",
              )}
            >
              {name}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
