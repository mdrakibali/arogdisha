import { toBengaliNumber } from "@arogdisha/utils"

import { TOUR_STEPS } from "@/constants/tour.constant"

/** "true" once the visitor closed or finished the tour. */
const CLOSED_KEY = "arogdisha:tour-closed"

/** A browser that refuses storage counts as closed, so it is never nagged. */
export function tourClosed() {
  try {
    return window.localStorage.getItem(CLOSED_KEY) === "true"
  } catch {
    return true
  }
}

export function closeTour() {
  try {
    window.localStorage.setItem(CLOSED_KEY, "true")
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
  const [{ driver }] = await Promise.all([
    import("driver.js"),
    import("driver.js/dist/driver.css"),
  ])
  const steps = TOUR_STEPS.filter(({ target }) => visibleMark(target))
  const total = toBengaliNumber(steps.length)
  const tour = driver({
    animate: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    popoverClass: "site-tour",
    overlayOpacity: 0.55,
    // A tap beside the box is most often a mistake.
    overlayClickBehavior: "none",
    stagePadding: 6,
    stageRadius: 12,
    showProgress: true,
    showButtons: ["next", "previous", "close"],
    nextBtnText: "পরেরটা",
    prevBtnText: "আগেরটা",
    doneBtnText: "বুঝেছি",
    closeBtnLabel: "গাইড বন্ধ করুন, আর দেখাবে না",
    steps: steps.map(({ target, title, description }, index) => ({
      // Looked up when its turn comes: the page may have redrawn since.
      element: () => visibleMark(target) ?? document.body,
      popover: {
        title: `${toBengaliNumber(index + 1)}. ${title}`,
        description,
        progressText: `ধাপ ${toBengaliNumber(index + 1)} / ${total}`,
      },
    })),
    onDestroyed: onEnd,
  })
  tour.drive()
  return () => tour.destroy()
}
