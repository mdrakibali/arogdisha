import type { AccountNavId } from "@/types/account.type"

export const ACCOUNT_NAV_ITEMS: readonly {
  readonly id: AccountNavId
  readonly label: string
  readonly href: string
}[] = [
  { id: "profile", label: "আমার প্রোফাইল", href: "/account" },
  { id: "reviews", label: "আমার রিভিউ", href: "/account/reviews" },
  {
    id: "contributions",
    label: "আমার যোগ করা তথ্য",
    href: "/account/contributions",
  },
  { id: "settings", label: "অ্যাকাউন্ট সেটিংস", href: "/account/settings" },
] as const

export const CONTRIBUTION_STATUS_LABELS = {
  DRAFT: "খসড়া",
  PENDING: "যাচাই চলছে",
  NEEDS_REVISION: "সংশোধন প্রয়োজন",
  APPROVED: "অনুমোদিত",
  REJECTED: "বাতিল",
  WITHDRAWN: "তুলে নেওয়া হয়েছে",
} as const

/** Only what the account menu does not already hold. */
export const ACCOUNT_QUICK_LINKS = [
  {
    id: "saved",
    href: "/saved",
    title: "সেভ করা তালিকা",
    subtitle: "ডাক্তার, ক্লিনিক ও অন্যান্য",
  },
  {
    id: "donor",
    href: "/blood-donation/join",
    title: "রক্তদাতার তথ্য",
    subtitle: "নম্বর, ছবি ও শেষ রক্ত দেওয়ার তারিখ",
  },
] as const

export const REVIEW_STATUS_META = {
  PENDING: {
    label: "যাচাই চলছে",
    className: "bg-status-pending-bg text-status-pending",
  },
  APPROVED: {
    label: "অনুমোদিত",
    className: "bg-status-verified-bg text-status-verified",
  },
  REJECTED: {
    label: "বাতিল",
    className: "bg-status-rejected-bg text-status-rejected",
  },
} as const

export const REVIEW_TARGET_LABELS = {
  doctor: "ডাক্তার",
  clinic_diagnostic: "ক্লিনিক",
  blood_bank: "ব্লাড ব্যাংক",
} as const
