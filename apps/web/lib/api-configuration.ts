export function parseApiOrigin(value: string): URL {
  const url = new URL(value)
  const loopback = ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname)
  if (
    (url.protocol !== "https:" && !(loopback && url.protocol === "http:")) ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  ) {
    throw new Error("Expected an HTTPS origin or a local HTTP origin")
  }
  return url
}

export function sessionCookieHeader(
  cookies: ReadonlyArray<{ name: string; value: string }>,
): string | undefined {
  const sessionCookies = cookies.filter(
    ({ name }) =>
      name === "better-auth.session_token" ||
      name === "__Secure-better-auth.session_token",
  )
  if (sessionCookies.length !== 1) return undefined
  const [{ name, value }] = sessionCookies
  return `${name}=${encodeURIComponent(value)}`
}

export function apiOrigin() {
  return parseApiOrigin(
    process.env.NEXT_PUBLIC_API_URL ??
      (process.env.NODE_ENV !== "production" ? "http://127.0.0.1:8787" : ""),
  )
}

/** Browser-safe, so client components can show uploaded photos too. */
export function publicMediaUrl(path: string | null | undefined) {
  if (!path || !/^\/api\/v1\/media\/[a-f\d-]{36}$/i.test(path)) return undefined
  return new URL(path, apiOrigin()).href
}
