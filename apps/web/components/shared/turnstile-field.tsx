"use client"

import { Button } from "@arogdisha/ui/components/ui/button"
import { useEffect, useRef, useState } from "react"

type Turnstile = {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string
      action: "review" | "contribution" | "correction"
      size: "compact"
      appearance: "interaction-only"
      "error-callback": () => void
    },
  ) => string
  remove: (id: string) => void
}

const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
const scriptUrl =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"

function loadTurnstile(): Promise<Turnstile> {
  const turnstileWindow = window as Window & { turnstile?: Turnstile }
  if (turnstileWindow.turnstile)
    return Promise.resolve(turnstileWindow.turnstile)
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${scriptUrl}"]`,
    )
    const script = existing ?? document.createElement("script")
    script.addEventListener(
      "load",
      () => {
        const api = turnstileWindow.turnstile
        if (api) resolve(api)
        else reject(new Error("Turnstile unavailable"))
      },
      { once: true },
    )
    script.addEventListener(
      "error",
      () => {
        script.remove()
        reject(new Error("Turnstile unavailable"))
      },
      { once: true },
    )
    if (!existing) {
      script.src = scriptUrl
      script.async = true
      document.head.append(script)
    }
  })
}

export function TurnstileField({
  action,
}: {
  action: "review" | "contribution" | "correction"
}) {
  const container = useRef<HTMLDivElement>(null)
  const [error, setError] = useState(false)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    if (!sitekey || !container.current) return
    const element = container.current
    let mounted = true
    let removeWidget: (() => void) | undefined
    loadTurnstile()
      .then((api) => {
        if (!mounted) return
        const widgetId = api.render(element, {
          sitekey,
          action,
          size: "compact",
          // Stays out of sight unless Cloudflare wants the person to tap it.
          appearance: "interaction-only",
          "error-callback": () => setError(true),
        })
        removeWidget = () => api.remove(widgetId)
      })
      .catch(() => {
        if (mounted) setError(true)
      })
    return () => {
      mounted = false
      removeWidget?.()
    }
  }, [action, attempt])
  if (!sitekey) return null
  return (
    <div className="space-y-2">
      <div ref={container} />
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          নিরাপত্তা যাচাই লোড হয়নি।{" "}
          <Button
            variant="link"
            size="sm"
            type="button"
            className="text-destructive underline"
            onClick={() => {
              setError(false)
              retry((n) => n + 1)
            }}
          >
            আবার চেষ্টা করুন
          </Button>
        </p>
      ) : null}
    </div>
  )
}
