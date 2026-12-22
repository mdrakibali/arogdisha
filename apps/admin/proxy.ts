import { NextResponse, type NextRequest } from "next/server"

export function proxy(request: NextRequest) {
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
