"use client"

import { useEffect, useEffectEvent } from "react"

/** Runs again and again, but only while the person is looking at the page. */
export function useRefresh(refresh: () => void, everyMs: number, on = true) {
  const run = useEffectEvent(refresh)
  useEffect(() => {
    if (!on) return
    const tick = () => {
      if (document.visibilityState === "visible") run()
    }
    const timer = setInterval(tick, everyMs)
    document.addEventListener("visibilitychange", tick)
    return () => {
      clearInterval(timer)
      document.removeEventListener("visibilitychange", tick)
    }
  }, [everyMs, on])
}
