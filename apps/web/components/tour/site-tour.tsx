"use client"

import "driver.js/dist/driver.css"
import { useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"

import { startTour, tourSeen } from "@/lib/site-tour"

const SETTLE_MS = 700

/** Shows a newcomer where to press, once, and again when asked from a menu. */
export function SiteTour() {
  const asked = useSearchParams().has("tour")
  const router = useRouter()

  useEffect(() => {
    if (!asked && tourSeen()) return
    let left = false
    let end: (() => void) | undefined
    const timer = window.setTimeout(async () => {
      // Someone who is already typing knows where to start.
      if (!asked && document.activeElement?.matches("input, textarea")) return
      const stop = await startTour(() => {
        if (asked && !left) router.replace("/", { scroll: false })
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
