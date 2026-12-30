const localApiOrigin = "http://127.0.0.1:8787"
const localAdminOrigin = "http://127.0.0.1:3001"
const loopbackHosts = new Set(["127.0.0.1", "localhost", "[::1]"])

export const apiUrl =
  process.env.NEXT_PUBLIC_API_URL ??
  (process.env.NODE_ENV === "production" ? "" : localApiOrigin)

export const webUrl =
  process.env.NEXT_PUBLIC_WEB_URL ??
  (process.env.NODE_ENV === "production" ? "" : "http://127.0.0.1:3000")

/** A stored file, readable only with an admin session. */
export const adminFileUrl = (id: string) =>
  `${apiUrl}/api/v1/admin/files/${encodeURIComponent(id)}`

function defaultAdminOrigin() {
  if (process.env.NODE_ENV === "production") return ""
  const api = URL.parse(apiUrl)
  if (!api || api.protocol !== "http:" || !loopbackHosts.has(api.hostname)) {
    return localAdminOrigin
  }
  return `${api.protocol}//${api.hostname}:3001`
}

const adminUrl = process.env.NEXT_PUBLIC_ADMIN_URL ?? defaultAdminOrigin()

function parseOrigin(value: string) {
  const url = URL.parse(value)
  if (!url || url.origin !== value) return null
  const loopback = loopbackHosts.has(url.hostname)
  if (url.protocol !== "https:" && !(loopback && url.protocol === "http:")) {
    return null
  }
  return url
}

export function adminSessionOrigins() {
  const api = parseOrigin(apiUrl)
  const admin = parseOrigin(adminUrl)
  // Better Auth uses a host-only cookie. Ports may differ on the same host.
  if (
    !api ||
    !admin ||
    api.hostname !== admin.hostname ||
    api.protocol !== admin.protocol
  ) {
    return null
  }
  return { api: api.origin, admin: admin.origin }
}

// A localhost page and a 127.0.0.1 API are cross-site for cookie purposes.
export function localAdminRedirect(requestUrl: URL) {
  const origins = adminSessionOrigins()
  const canonical = origins ? new URL(origins.admin) : null
  if (
    !canonical ||
    canonical.origin === requestUrl.origin ||
    canonical.protocol !== requestUrl.protocol ||
    canonical.port !== requestUrl.port ||
    !loopbackHosts.has(canonical.hostname) ||
    !loopbackHosts.has(requestUrl.hostname)
  ) {
    return null
  }
  canonical.pathname = requestUrl.pathname
  canonical.search = requestUrl.search
  return canonical
}
