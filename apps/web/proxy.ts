import { NextResponse, type NextRequest } from "next/server"

export function proxy(request: NextRequest) {
  const requestHeaders = new Headers(request.headers)
  // Record the router-owned path before rendering asynchronous loading boundaries.
  requestHeaders.set(
    "x-arogdisha-route",
    request.nextUrl.pathname + request.nextUrl.search,
  )
  requestHeaders.set(
    "x-arogdisha-document",
    request.headers.has("rsc") ? "0" : "1",
  )
  return NextResponse.next({ request: { headers: requestHeaders } })
}

export const config = {
  matcher: [
    "/((?!api/|_next/|images/|illustrations/|icons/|favicon.ico|manifest.webmanifest|robots.txt|sitemap.xml).*)",
  ],
}
