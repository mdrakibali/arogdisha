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
