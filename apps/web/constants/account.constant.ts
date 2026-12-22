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
