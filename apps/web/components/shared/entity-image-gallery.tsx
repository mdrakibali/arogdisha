"use client"

import { useState } from "react"
import Image from "next/image"
import { cn } from "cn"

export interface GalleryImageItem {
  readonly src: string
  readonly alt: string
  readonly caption?: string
}

type EntityImageGalleryProps = {
  readonly headingId: string
  readonly title?: string
  readonly subtitle?: string
  readonly images: readonly GalleryImageItem[]
  readonly muted?: boolean
}

export function EntityImageGallery({
  headingId,
  title = "প্রতিষ্ঠানের ছবি ও পরিবেশ",
  subtitle = "প্রতীকী ও সংগৃহীত ছবি — বাস্তব অবস্থা সরাসরি নিশ্চিত করুন।",
  images,
  muted = false,
}: EntityImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0)

  if (images.length === 0) return null

  const active = images[activeIndex] ?? images[0]
  if (!active) return null

  return (
    <section
      aria-labelledby={headingId}
      className={muted ? "bg-muted py-10" : "bg-background py-10"}
    >
      <div className="container space-y-5">
        <div className="space-y-1">
          <h2
            id={headingId}
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            {title}
          </h2>
          <p className="text-base text-muted-foreground sm:text-lg">
            {subtitle}
          </p>
        </div>

        <div className="space-y-3">
          <figure className="relative aspect-[16/7] w-full overflow-hidden rounded-2xl border border-border bg-muted">
            <Image
              src={active.src}
              alt={active.alt}
              fill
              sizes="(max-width: 1024px) 100vw, 1140px"
              className="object-cover"
            />
            {active.caption ? (
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/35 to-transparent px-4 py-3 text-sm font-medium text-white">
                {active.caption}
              </figcaption>
            ) : null}
          </figure>

          {images.length > 1 ? (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
              {images.map((img, idx) => {
                const isSelected = idx === activeIndex
                return (
                  <button
                    key={img.src + idx}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`ছবি ${idx + 1}: ${img.alt}`}
                    aria-pressed={isSelected}
                    className={cn(
                      "relative aspect-[16/10] cursor-pointer overflow-hidden rounded-xl border-2 transition-all focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring",
                      isSelected
                        ? "border-action ring-2 ring-action/30"
                        : "border-border opacity-80 hover:opacity-100",
                    )}
                  >
                    <Image
                      src={img.src}
                      alt={img.alt}
                      fill
                      sizes="220px"
                      className="object-cover"
                    />
                  </button>
                )
              })}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}

