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
    kind: "correction",
    title: "আলফা ডায়াগনস্টিক — CBC পরীক্ষার মূল্য",
    status: "approved",
    statusLabel: "অনুমোদিত",
    subtitle: "সংশোধন #DEMO-003 · যাচাই করা হয়েছে",
    fieldLabel: "পরীক্ষার ফি",
    previousValue: "৪০০ টাকা",
    proposedValue: "৪৫০ টাকা",
    note: "রসিদের তথ্যের ভিত্তিতে মূল্য হালনাগাদ করা হয়েছে।",
  },
  {
    id: "contrib-4",
    code: "#DEMO-004",
    kind: "correction",
    title: "ঠাকুরগাঁও ব্লাড ব্যাংক এন্ড ট্রান্সফিউশন সেন্টার",
    status: "pending",
    statusLabel: "পর্যালোচনাধীন",
    subtitle: "সংশোধন #DEMO-004 · উৎস যাচাই চলছে",
    fieldLabel: "সেবার সময়",
    previousValue: "প্রকাশিত নয় (সরাসরি ফোনে নিশ্চিত করুন)",
    proposedValue: "সকাল ৮টা – রাত ১০টা (জরুরি সেবা ২৪ ঘণ্টা)",
    note: "প্রতিষ্ঠানের নোটিশ বোর্ডের তথ্যের ভিত্তিতে পাঠানো হয়েছে।",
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
