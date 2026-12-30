/** Where each notice for admins leads. `AUTO` lists what published itself. */
const QUEUES = new Map([
  ["submissions", "/submissions?status=PENDING"],
  ["reviews", "/reviews?status=PENDING"],
  ["community", "/community"],
  ["auto-submissions", "/submissions?status=AUTO"],
  ["auto-reviews", "/reviews?status=AUTO"],
])

/** The page of Admin that belongs to a queue, or null for an unknown one. */
export function staffQueueUrl(
  webUrl: string | undefined,
  queue: string,
): string | null {
  const page = QUEUES.get(queue)
  if (!page) return null
  const site = URL.parse(webUrl ?? "http://127.0.0.1:3000")
  if (!site) return null
  if (site.protocol === "https:") site.hostname = `admin.${site.hostname}`
  else site.port = "3001"
  return new URL(page, site).href
}
