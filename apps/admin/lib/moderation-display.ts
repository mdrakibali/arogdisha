import type { AdminReviewQueueItemSchema } from "@arogdisha/contracts/validators/community"
import type { z } from "zod"

import { webUrl } from "@/lib/api-configuration"

const reviewTargets = {
  doctor: { title: "ডাক্তার", path: "doctors" },
  clinic_diagnostic: { title: "ক্লিনিক", path: "clinics" },
  blood_bank: { title: "ব্লাড ব্যাংক", path: "blood-banks" },
}

export function reviewTarget(
  review: z.output<typeof AdminReviewQueueItemSchema>,
) {
  const { title, path } = reviewTargets[review.targetType]
  const origin = URL.parse(webUrl)
  return {
    title,
    name: review.targetName ?? review.targetId,
    url:
      origin &&
      ["https:", "http:"].includes(origin.protocol) &&
      review.targetSlug
        ? new URL(`/${path}/${encodeURIComponent(review.targetSlug)}`, origin)
            .href
        : undefined,
  }
}

export function contributionTitle(item: {
  category: string
  targetName?: string | null
  id: string
}) {
  if (item.targetName) return item.targetName
  return `${categoryLabel(item.category)} · ${item.id.slice(0, 8)}`
}

export function categoryLabel(category: string) {
  return category === "correction" ? "সংশোধন" : "নতুন তথ্য"
}
