import { toBengaliNumber } from "@arogdisha/utils"

import { TOUR_STEPS } from "@/constants/tour.constant"

const SEEN_KEY = "arogdisha:tour-seen"

/** A browser that refuses storage counts as seen, so it is never nagged. */
export function tourSeen() {
  try {
    return window.localStorage.getItem(SEEN_KEY) === "1"
  } catch {
    return true
  }
}

function markSeen() {
  try {
    window.localStorage.setItem(SEEN_KEY, "1")
  } catch {
    // Nothing to keep it in.
  }
}

const visibleMark = (target: string) =>
  [...document.querySelectorAll(`[data-tour="${target}"]`)].find(
    (element) =>
      element.checkVisibility() && element.getBoundingClientRect().width > 0,
  )

/** Points at the main controls one by one. Returns a function that ends it. */
export async function startTour(onEnd: () => void) {
  const { driver } = await import("driver.js")
  const steps = TOUR_STEPS.flatMap(({ target, title, description }) => {
    const element = visibleMark(target)
    return element ? [{ element, title, description }] : []
  })
  const total = toBengaliNumber(steps.length)
  const tour = driver({
    animate: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    popoverClass: "site-tour",
    overlayOpacity: 0.55,
    stagePadding: 6,
    stageRadius: 12,
    showProgress: true,
    showButtons: ["next", "previous", "close"],
    nextBtnText: "পরেরটা",
    prevBtnText: "আগেরটা",
    doneBtnText: "বুঝেছি",
    steps: steps.map(({ element, ...popover }, index) => ({
      element,
      popover: {
        ...popover,
        progressText: `${toBengaliNumber(index + 1)}/${total}`,
      },
    })),
    onPopoverRender: ({ closeButton }) => {
      closeButton.ariaLabel = "বন্ধ করুন"
    },
    onDestroyed: () => {
      markSeen()
      onEnd()
    },
  })
  tour.drive()
  return () => tour.destroy()
}
