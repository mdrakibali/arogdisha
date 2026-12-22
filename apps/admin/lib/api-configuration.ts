const localApiOrigin = "http://127.0.0.1:8787"
const localAdminOrigin = "http://127.0.0.1:3001"

export const apiUrl =
  process.env.NEXT_PUBLIC_API_URL ??
  (process.env.NODE_ENV === "production" ? "" : localApiOrigin)

export const webUrl = process.env.NEXT_PUBLIC_WEB_URL ??
  (process.env.NODE_ENV === "production" ? "" : "http://127.0.0.1:3000")

const adminUrl =
  process.env.NEXT_PUBLIC_ADMIN_URL ??
  (process.env.NODE_ENV === "production" ? "" : localAdminOrigin)

function parseOrigin(value: string) {
  const url = URL.parse(value)
  if (!url || url.origin !== value) return null
  const loopback = ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname)
  if (url.protocol !== "https:" && !(loopback && url.protocol === "http:")) {
    return null
  }
  return url
}

export function adminSessionOrigins() {
  const api = parseOrigin(apiUrl)
  const admin = parseOrigin(adminUrl)
  // Better Auth uses a host-only cookie. Ports may differ on the same host.
  if (!api || !admin || api.hostname !== admin.hostname || api.protocol !== admin.protocol) {
    return null
  }
  return { api: api.origin, admin: admin.origin }
}
