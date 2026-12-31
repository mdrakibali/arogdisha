import { USER_ROLES, type Permission, type UserRole } from "@arogdisha/contracts"

/** What each role is called on screen and what it lets a person do. */
export const ROLE_GUIDE: Record<
  UserRole,
  { readonly label: string; readonly can: string }
> = {
  USER: {
    label: "সাধারণ ব্যবহারকারী",
    can: "তথ্য যোগ ও সংশোধনের প্রস্তাব, রিভিউ, পোস্ট ও মন্তব্য করতে পারেন।",
  },
  ADMIN: {
    label: "অ্যাডমিন",
    can: "সব কাজ: তথ্য সম্পাদনা, জমা তথ্য, রিভিউ ও পোস্টে সিদ্ধান্ত, ভূমিকা বদলানো ও অ্যাকাউন্ট স্থগিত করা।",
  },
}

/** Human-readable Bengali labels for account permissions shown in Profile. */
export const PERMISSION_LABELS: Record<Permission, string> = {
  "profile:read": "নিজের প্রোফাইল দেখা",
  "profile:update": "নিজের প্রোফাইলের তথ্য হালনাগাদ করা",
  "contribution:create": "নতুন তথ্য ও সংশোধনের প্রস্তাব জমা দেওয়া",
  "contribution:manage_own": "নিজের জমা দেওয়া প্রস্তাব দেখা ও পরিচালনা করা",
  "review:create": "হাসপাতাল বা ডাক্তারের রিভিউ লেখা",
  "directory:manage": "হাসপাতাল, ক্লিনিক, ব্লাড ব্যাংক, ফার্মেসি ও অ্যাম্বুলেন্স পরিচালনা",
  "doctor:manage": "ডাক্তার, চেম্বার ও বিশেষজ্ঞতা পরিচালনা",
  "test_price:manage": "মেডিকেল টেস্ট ও পরীক্ষার মূল্য তালিকা পরিচালনা",
  "verification:execute": "প্রতিষ্ঠান ও রেকর্ডের তথ্য যাচাই ও উৎস যুক্ত করা",
  "moderation:review": "ব্যবহারকারীর রিভিউ অনুমোদন, লুকানো বা বাতিল করা",
  "moderation:submission": "জমা তথ্য, সংশোধন প্রস্তাব ও কমিউনিটি পোস্ট মডারেশন",
  "user:manage": "ব্যবহারকারী অ্যাকাউন্ট সক্রিয় বা স্থগিত করা",
  "role:delegate": "ব্যবহারকারীর ভূমিকা (রোল) পরিবর্তন করা",
  "audit:read": "অডিট লগ ও সর্বশেষ পরিবর্তনের ইতিহাস দেখা",
}

export const ROLE_OPTIONS = USER_ROLES.map((value) => ({
  value,
  label: ROLE_GUIDE[value].label,
}))
