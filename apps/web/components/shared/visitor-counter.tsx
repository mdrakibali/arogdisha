import Script from "next/script"

import { VISITOR_COUNTER_TOKEN } from "@/lib/visitor-counter"

/** Cloudflare Web Analytics: counts visits without cookies. Off without a token. */
export function VisitorCounter() {
  return VISITOR_COUNTER_TOKEN ? (
    <Script
      src="https://static.cloudflareinsights.com/beacon.min.js"
      strategy="afterInteractive"
      data-cf-beacon={JSON.stringify({ token: VISITOR_COUNTER_TOKEN })}
    />
  ) : null
}
