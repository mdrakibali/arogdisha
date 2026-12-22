import type { PublicFacilityDetail } from "@arogdisha/contracts"

export const unavailable = "প্রকাশিত তথ্য নেই"

export function feeLabel(value: string | null) {
  return value === null ? "মূল্য প্রকাশিত হয়নি" : `৳${value}`
}

export function freshnessLabel(date: string | null, stale: boolean) {
  if (!date) return "যাচাইয়ের তারিখ প্রকাশিত হয়নি"
  const formatted = new Intl.DateTimeFormat("bn-BD", {
    dateStyle: "medium",
    timeZone: "Asia/Dhaka",
  }).format(new Date(date))
  return stale
    ? `শেষ যাচাই ${formatted} · হালনাগাদ প্রয়োজন`
    : `শেষ যাচাই ${formatted}`
}

export function verificationLabel(
  status: PublicFacilityDetail["verificationStatus"],
) {
  const labels = {
    VERIFIED: "যাচাইকৃত",
    PENDING: "যাচাই অপেক্ষমাণ",
    REJECTED: "যাচাই প্রত্যাখ্যাত",
    NEEDS_REVERIFICATION: "হালনাগাদ প্রয়োজন",
  }
  return labels[status]
}

export function phoneHref(phone: string | null | undefined) {
  const normalized = phone?.replace(/[ ()-]/g, "")
  return normalized && /^\+?[0-9]{3,18}$/.test(normalized)
    ? `tel:${normalized}`
    : undefined
}

export function externalHttpUrl(value: string | null | undefined) {
  if (!value) return undefined
  try {
    const url = new URL(value)
    if (
      ["https:", "http:"].includes(url.protocol) &&
      !url.username &&
      !url.password
    ) {
      return url.href
    }
  } catch {
    return undefined
  }
}
