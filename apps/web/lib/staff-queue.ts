const QUEUES = new Set(["submissions", "reviews", "community"])

/** The page of Admin that belongs to a queue, or null for an unknown one. */
export function staffQueueUrl(
  webUrl: string | undefined,
  queue: string,
): string | null {
  if (!QUEUES.has(queue)) return null
  const site = URL.parse(webUrl ?? "http://127.0.0.1:3000")
  if (!site) return null
  if (site.protocol === "https:") site.hostname = `admin.${site.hostname}`
  else site.port = "3001"
  site.pathname = `/${queue}`
  return site.href
}
