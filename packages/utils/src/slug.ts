export function generateSlug(input: string, fallbackPrefix = "item"): string {
  const ascii = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")

  const suffix = crypto.randomUUID().slice(0, 6)
  if (ascii.length >= 2) {
    return `${ascii}-${suffix}`
  }

  return `${fallbackPrefix}-${suffix}`
}

