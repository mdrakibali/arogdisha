import { NextResponse, type NextRequest } from "next/server"

import { localAdminRedirect } from "@/lib/api-configuration"

export function proxy(request: NextRequest) {
  const url = new URL(request.url)
  const authority = request.headers.get("host")
  const incoming = authority ? URL.parse(`${url.protocol}//${authority}`) : null
  if (incoming?.host === authority) url.host = incoming.host

  const canonical =
    request.method === "GET" || request.method === "HEAD"
      ? localAdminRedirect(url)
      : null
  if (canonical) {
    const redirect = NextResponse.redirect(canonical)
    redirect.headers.set("Cache-Control", "private, no-store")
    return redirect
  }
  const route = request.nextUrl.pathname + request.nextUrl.search
  const headers = new Headers(request.headers)
  headers.set("x-arogdisha-admin-route", route)
  const response = NextResponse.next({ request: { headers } })
  response.headers.set("Cache-Control", "private, no-store")
  return response
}

export const config = {
  matcher: ["/((?!_next/|images/|favicon.ico).*)"],
}
