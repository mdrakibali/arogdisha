import type { CommunityPost, PostKind } from "@arogdisha/contracts"
import { BLOOD_GROUPS } from "@arogdisha/contracts"
import { toBengaliNumber } from "@arogdisha/utils"

export const POST_KIND_LABEL: Record<PostKind, string> = {
  QUESTION: "প্রশ্ন",
  BLOOD: "রক্ত লাগবে",
  NOTICE: "খবর",
}

export const BLOOD_GROUP_OPTIONS = BLOOD_GROUPS.map((group) => ({
  value: group,
  label: bloodGroupLabel(group),
}))

/** What the API writes in place of a name the person asked to hide. */
export const HIDDEN_AUTHORS: ReadonlySet<string> = new Set([
  "নাম প্রকাশে অনিচ্ছুক",
  "প্রশ্নকারী",
])

/** "AB-" is read as "AB−", so a minus is never missed. */
export function bloodGroupLabel(group: string) {
  return group.replace("-", "−")
}

export function dayLabel(date: string) {
  return new Intl.DateTimeFormat("bn-BD", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`))
}

export function timeAgo(date: string, now = Date.now()) {
  const minutes = Math.floor((now - Date.parse(date)) / 60_000)
  if (minutes < 1) return "এইমাত্র"
  if (minutes < 60) return `${toBengaliNumber(minutes)} মিনিট আগে`
  if (minutes < 1440)
    return `${toBengaliNumber(Math.floor(minutes / 60))} ঘণ্টা আগে`
  if (minutes < 10_080)
    return `${toBengaliNumber(Math.floor(minutes / 1440))} দিন আগে`
  return new Intl.DateTimeFormat("bn-BD", {
    dateStyle: "medium",
    timeZone: "Asia/Dhaka",
  }).format(new Date(date))
}

/** What a person's approved contributions say about them, or nothing yet. */
export function contributorBadge(approvedContributions: number) {
  if (approvedContributions >= 20) return "সেরা তথ্যদাতা"
  if (approvedContributions >= 5) return "নিয়মিত তথ্যদাতা"
  if (approvedContributions >= 1) return "তথ্যদাতা"
  return null
}

/** Newer copies replace older ones; the order stays newest first. */
export function mergePosts(
  current: readonly CommunityPost[],
  incoming: readonly CommunityPost[],
) {
  const byId = new Map(current.map((post) => [post.id, post]))
  for (const post of incoming) byId.set(post.id, post)
  return [...byId.values()].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  )
}
