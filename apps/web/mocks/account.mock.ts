import type {
  AccountComplaintItem,
  AccountContributionItem,
  AccountNavId,
  AccountReviewItem,
} from "@/types/account.type"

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
  { id: "complaints", label: "আমার অভিযোগ", href: "/account/complaints" },
  { id: "settings", label: "অ্যাকাউন্ট সেটিংস", href: "/account/settings" },
] as const

export const DEMO_ACCOUNT_USER = {
  name: "মো. রাকিবুল ইসলাম (ডেমো)",
  email: "rakib.demo@arogdisha.org",
} as const

export const DEMO_ACCOUNT_CONTRIBUTIONS: readonly AccountContributionItem[] = [
  {
    id: "contrib-1",
    code: "#DEMO-001",
    title: "চেম্বার সময়সূচি সংশোধন",
    status: "needs-revision",
    statusLabel: "সংশোধন প্রয়োজন",
    subtitle: "অনুরোধ #DEMO-001 · সংশোধন প্রয়োজন",
    editHref: "/contribute/doctor",
  },
  {
    id: "contrib-2",
    code: "#DEMO-002",
    title: "নতুন প্রতিষ্ঠানের তথ্য",
    status: "pending",
    statusLabel: "পর্যালোচনাধীন",
    subtitle: "অনুরোধ #DEMO-002 · উৎস যাচাই চলছে",
    note: "সিদ্ধান্তের পর এখানে আপডেট দেখাবে।",
  },
  {
    id: "contrib-3",
    code: "#DEMO-003",
    title: "প্রকাশিত পরীক্ষার মূল্য",
    status: "approved",
    statusLabel: "অনুমোদিত",
    subtitle: "অনুরোধ #DEMO-003 · যাচাই করা হয়েছে",
    note: "অনুমোদিত তথ্য: পরীক্ষার নতুন ফিচার দিন।",
  },
] as const

export const DEMO_ACCOUNT_COMPLAINTS: readonly AccountComplaintItem[] = [
  {
    id: "comp-1",
    title: "সেবা নেওয়ার সময় অপেক্ষার অভিজ্ঞতা",
    status: "pending",
    statusLabel: "পর্যালোচনাধীন",
    note: "প্রদর্শনী নমুনা · কোনো বাস্তব অভিযোগ নয়",
    visibilityNote: "প্রকাশের অবস্থা: নাম ছাড়া প্রকাশ · প্রকাশ এখনো হয়নি",
  },
] as const

export const DEMO_ACCOUNT_REVIEWS: readonly AccountReviewItem[] = [] as const

