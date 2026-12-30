"use client"

import { Children, useEffect, useRef, useState, type ReactNode } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { toBengaliNumber } from "@arogdisha/utils"
import { cn } from "cn"

import { Button } from "@arogdisha/ui/components/ui/button"

type CardSliderProps = {
  readonly headingId: string
  readonly title: string
  readonly description: string
  readonly action: ReactNode
  readonly children: ReactNode
}

/** A row of cards: swipe on a phone, arrows on a wide screen. Never moves by itself. */
export function CardSlider({
  headingId,
  title,
  description,
  action,
  children,
}: CardSliderProps) {
  const track = useRef<HTMLUListElement>(null)
  const [edges, setEdges] = useState({ start: true, end: true })
  const [pages, setPages] = useState({ count: 1, current: 0 })

  useEffect(() => {
    const list = track.current
    if (!list) return
    const update = () => {
      setEdges({
        start: list.scrollLeft <= 2,
        end: list.scrollLeft + list.clientWidth >= list.scrollWidth - 2,
      })
      const hidden = list.scrollWidth - list.clientWidth
      const count =
        hidden > 2 ? Math.ceil(list.scrollWidth / list.clientWidth - 0.05) : 1
      setPages({
        count,
        current:
          count > 1 ? Math.round((list.scrollLeft / hidden) * (count - 1)) : 0,
      })
    }
    const observer = new ResizeObserver(update)
    observer.observe(list)
    list.addEventListener("scroll", update, { passive: true })
    return () => {
      observer.disconnect()
      list.removeEventListener("scroll", update)
    }
  }, [])

  function move(direction: 1 | -1) {
    const list = track.current
    list?.scrollBy({ left: direction * list.clientWidth, behavior: "smooth" })
  }

  function goTo(page: number) {
    const list = track.current
    if (!list) return
    const hidden = list.scrollWidth - list.clientWidth
    list.scrollTo({
      left: (hidden * page) / (pages.count - 1),
      behavior: "smooth",
    })
  }

  return (
    <div className="container space-y-4 sm:space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl space-y-1">
          <h2
            id={headingId}
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            {title}
          </h2>
          <p className="text-base text-muted-foreground sm:text-lg">
            {description}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {action}
          {edges.start && edges.end ? null : (
            <div className="hidden gap-2 md:flex">
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={`${title}: আগের কার্ড`}
                disabled={edges.start}
                onClick={() => move(-1)}
                className="size-11 rounded-full text-primary"
              >
                <ChevronLeft className="size-5" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={`${title}: পরের কার্ড`}
                disabled={edges.end}
                onClick={() => move(1)}
                className="size-11 rounded-full text-primary"
              >
                <ChevronRight className="size-5" aria-hidden="true" />
              </Button>
            </div>
          )}
        </div>
      </div>

      <ul
        ref={track}
        aria-labelledby={headingId}
        className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto overscroll-x-contain px-4 pb-1 [scrollbar-width:none] motion-reduce:scroll-auto sm:gap-4 md:mx-0 md:scroll-px-0 md:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {Children.map(children, (child) => (
          <li className="flex w-[82%] shrink-0 snap-start sm:w-[46%] lg:w-[calc((100%-3rem)/4)]">
            {child}
          </li>
        ))}
      </ul>

      {pages.count > 1 ? (
        <div className="flex justify-center">
          {Array.from({ length: pages.count }, (_, page) => (
            <button
              key={page}
              type="button"
              onClick={() => goTo(page)}
              aria-label={`${title}: ${toBengaliNumber(page + 1)} নম্বর অংশ`}
              aria-current={page === pages.current ? "true" : undefined}
              className="group flex h-8 min-w-6 items-center justify-center px-1 outline-none"
            >
              <span
                className={cn(
                  "h-2.5 rounded-full transition-all group-focus-visible:ring-3 group-focus-visible:ring-ring",
                  page === pages.current
                    ? "w-7 bg-action"
                    : "w-2.5 bg-primary/25 group-hover:bg-primary/50",
                )}
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
