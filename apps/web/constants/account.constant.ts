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
  PENDING: "পর্যালোচনাধীন",
  NEEDS_REVISION: "সংশোধন প্রয়োজন",
  APPROVED: "অনুমোদিত",
  REJECTED: "প্রত্যাখ্যাত",
  WITHDRAWN: "প্রত্যাহার করা হয়েছে",
} as const

export const CONTRIBUTION_CATEGORY_LABELS = {
  doctor: "ডাক্তার",
  clinic: "ক্লিনিক ও ডায়াগনস্টিক",
  blood_bank: "ব্লাড ব্যাংক",
  pharmacy: "ফার্মেসি",
  ambulance: "অ্যাম্বুলেন্স",
  correction: "তথ্য সংশোধন",
} as const

export const ACCOUNT_QUICK_LINKS = [
  {
    id: "contribute",
    href: "/contribute",
    title: "তথ্য যোগ করুন",
    subtitle: "নতুন ডাক্তার বা প্রতিষ্ঠান",
    highlight: true,
  },
  {
    id: "contributions",
    href: "/account/contributions",
    title: "আমার অবদান",
    subtitle: "জমা দেওয়া তথ্যের অবস্থা",
    highlight: false,
  },
  {
    id: "reviews",
    href: "/account/reviews",
    title: "আমার রিভিউ",
    subtitle: "প্রকাশিত ও পর্যালোচনাধীন",
    highlight: false,
  },
  {
    id: "settings",
    href: "/account/settings",
    title: "সেটিংস ও সেশন",
    subtitle: "নিরাপত্তা ও গোপনীয়তা",
    highlight: false,
  },
] as const

export const REVIEW_STATUS_META = {
  PENDING: {
    label: "পর্যালোচনাধীন",
    className: "bg-status-pending-bg text-status-pending",
  },
  APPROVED: {
    label: "অনুমোদিত",
    className: "bg-status-verified-bg text-status-verified",
  },
  REJECTED: {
    label: "প্রত্যাখ্যাত",
    className: "bg-status-rejected-bg text-status-rejected",
  },
} as const

export const REVIEW_TARGET_LABELS = {
  doctor: "ডাক্তার",
  clinic_diagnostic: "ক্লিনিক",
  blood_bank: "ব্লাড ব্যাংক",
} as const
