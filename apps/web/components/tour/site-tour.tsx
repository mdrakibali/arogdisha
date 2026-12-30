"use client"

import "driver.js/dist/driver.css"
import { useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"

import { closeTour, startTour, tourClosed } from "@/lib/site-tour"

const SETTLE_MS = 700

/**
 * Shows a newcomer where to press. Once closed or finished it stays away, and
 * opens again only from a menu. A page that was just left does not count.
 */
export function SiteTour() {
  const asked = useSearchParams().has("tour")
  const router = useRouter()

  useEffect(() => {
    if (!asked && tourClosed()) return
    let left = false
    let end: (() => void) | undefined
    const timer = window.setTimeout(async () => {
      // Someone who is already typing knows where to start.
      if (!asked && document.activeElement?.matches("input, textarea")) return
      const stop = await startTour(() => {
        if (left) return
        closeTour()
        if (asked) router.replace("/", { scroll: false })
      })
      if (left) stop()
      else end = stop
    }, SETTLE_MS)
    return () => {
      left = true
      window.clearTimeout(timer)
      end?.()
    }
  }, [asked, router])

  return null
}
