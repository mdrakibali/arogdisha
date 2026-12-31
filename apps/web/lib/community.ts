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

/** Returns "আজ" or "আগামীকাল" when a blood request is needed urgently. */
export function bloodUrgencyLabel(
  neededOn: string,
  now = new Date(),
): string | null {
  const todayDhaka = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
  }).format(now)
  const tomorrowDhaka = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
  }).format(new Date(now.getTime() + 86_400_000))
  if (neededOn === todayDhaka) return "জরুরি • আজ লাগবে"
  if (neededOn === tomorrowDhaka) return "জরুরি • আগামীকাল"
  return null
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

/**
 * Brings a list up to date with the newest page. `waiting` holds posts that
 * are new since the list was read. A post that is gone from the page is gone
 * from the list, but one older than the whole page is left alone.
 */
export function refreshPosts(
  current: readonly CommunityPost[],
  latest: readonly CommunityPost[],
  isWholeList: boolean,
) {
  const fresh = new Map(latest.map((post) => [post.id, post]))
  const known = new Set(current.map((post) => post.id))
  const newest = current[0]?.createdAt ?? ""
  const oldest = isWholeList ? "" : (latest.at(-1)?.createdAt ?? "")
  return {
    posts: current.flatMap((post) => {
      const copy = fresh.get(post.id)
      return copy ? [copy] : post.createdAt < oldest ? [post] : []
    }),
    waiting: latest.filter(
      (post) => !known.has(post.id) && post.createdAt > newest,
    ),
  }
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
